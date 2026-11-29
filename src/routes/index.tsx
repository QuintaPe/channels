import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { getPlaylist, type Channel, type Group, type PlaylistData } from "@/lib/playlist.functions";
import { loadEpg, resolveProgrammes, withoutEnded, type EpgData } from "@/lib/epg.functions";
import { readCache, writeCache } from "@/lib/cache";
import { foldText, formatUpdatedAt, groupOptions, startViewTransition } from "@/lib/utils";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { GroupSection } from "@/components/GroupSection";
import { LiveDot } from "@/components/LiveDot";
import { SearchInput } from "@/components/SearchInput";
import { ChannelScheduleSheet } from "@/components/ChannelScheduleSheet";
import { ChannelSkeleton } from "@/components/ChannelSkeleton";

function urlParam(name: string): string | null {
  return new URLSearchParams(window.location.search).get(name);
}

export default function Index() {
  // Start from the last saved list/guide (instant repeat visits), then refresh.
  const [data, setData] = useState(() => readCache<PlaylistData>("playlist"));
  const [epg, setEpg] = useState(() => {
    const cached = readCache<EpgData>("epg");
    return cached && withoutEnded(cached);
  });
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const lastLoad = useRef(0);
  const loadData = async () => {
    lastLoad.current = Date.now();
    setIsFetching(true);
    setError(null);
    // The guide is optional: it fills in when ready, a failure only leaves the
    // cards without EPG.
    void loadEpg().then(
      (fresh) => {
        setEpg(fresh);
        writeCache("epg", fresh);
      },
      (err) => console.error("Error loading EPG:", err),
    );
    try {
      const fresh = await getPlaylist();
      setData(fresh);
      writeCache("playlist", fresh);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Coming back to a tab left open for a while: refresh the list and guide.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - lastLoad.current > 5 * 60_000) {
        loadData();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  // "/" focuses the visible search box (like GitHub or YouTube).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement).closest("input, textarea, [contenteditable='true']")) return;
      const input = [...document.querySelectorAll<HTMLInputElement>('input[type="search"]')].find(
        (el) => el.offsetParent,
      );
      if (!input) return;
      e.preventDefault();
      input.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Search and group live in the URL (?q=…&g=…) so a reload or a shared link keeps them.
  const [query, setQuery] = useState(() => urlParam("q") ?? "");
  // The input updates at once; filtering the list follows at lower priority.
  const deferredQuery = useDeferredValue(query);
  const [selected, setSelected] = useState<Channel | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const openChannel = useCallback((channel: Channel) => {
    setSelected(channel);
    setSheetOpen(true);
  }, []);
  const [activeGroup, setActiveGroup] = useState<string | null>(() => urlParam("g"));
  /** Picks a group, or clears the filter when it is already active (null = all). */
  const selectGroup = (name: string | null) =>
    startViewTransition(() => {
      setActiveGroup((current) => (current === name ? null : name));
      // The new group starts at the top, not wherever the old list was scrolled.
      window.scrollTo({ top: 0 });
    });

  useEffect(() => {
    const params = new URLSearchParams();
    if (activeGroup) params.set("g", activeGroup);
    if (deferredQuery.trim()) params.set("q", deferredQuery.trim());
    const search = params.size ? `?${params}` : "";
    if (search !== window.location.search) {
      window.history.replaceState(null, "", `${window.location.pathname}${search}`);
    }
  }, [activeGroup, deferredQuery]);

  // Tab title follows the filters: "dazn · FORMULA 1 · SportStream".
  useEffect(() => {
    document.title = [deferredQuery.trim(), activeGroup, "SportStream"].filter(Boolean).join(" · ");
  }, [activeGroup, deferredQuery]);

  const filtered = useMemo<Group[]>(() => {
    if (!data) return [];
    const q = foldText(deferredQuery.trim());
    return data.groups
      .filter((g) => (activeGroup ? g.name === activeGroup : true))
      .map((g) => ({
        ...g,
        // A query that matches the group name ("formula") keeps the whole group.
        channels:
          q && !foldText(g.name).includes(q)
            ? g.channels.filter(
                (c) =>
                  foldText(c.name).includes(q) ||
                  foldText(c.tvgId).includes(q) ||
                  c.acestreamId.toLowerCase().includes(q),
              )
            : g.channels,
      }))
      .filter((g) => g.channels.length > 0);
  }, [data, deferredQuery, activeGroup]);

  const visibleCount = filtered.reduce((n, g) => n + g.channels.length, 0);

  return (
    <div className="min-h-screen bg-background">
      <Header query={query} setQuery={setQuery} refetch={loadData} isFetching={isFetching} />

      <div className="mx-auto flex w-full max-w-[1500px] gap-0">
        <Sidebar activeGroup={activeGroup} selectGroup={selectGroup} data={data} />

        {/* Main */}
        <main className="main-content min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <SearchInput value={query} onChange={setQuery} className="mb-4 md:hidden" />

          {/* Page title */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-5">
            <div>
              <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                <LiveDot />
                Lista en directo
              </div>
              <h1 className="mt-2 font-display text-[26px] font-semibold tracking-tight text-foreground">
                {activeGroup ?? "Todos los canales"}
              </h1>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {data
                  ? `${visibleCount} de ${data.totalChannels} canales · ${data.groups.length} categorías${
                      data.generatedAt
                        ? ` · Actualizada ${formatUpdatedAt(Date.parse(data.generatedAt))}`
                        : ""
                    }`
                  : "Cargando lista de canales…"}
              </p>
            </div>
          </div>

          {/* Mobile group filter */}
          {data && (
            <div className="-mx-4 mb-6 flex gap-1.5 overflow-x-auto px-4 lg:hidden">
              {groupOptions(data).map((g) => (
                <button
                  key={g.name ?? ""}
                  type="button"
                  onClick={() => selectGroup(g.name)}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 py-1 text-[12px] transition-colors ${
                    activeGroup === g.name
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border bg-secondary/50 text-muted-foreground"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          )}

          {!data && !error && <ChannelSkeleton />}

          {error &&
            (data ? (
              // A refresh failed but the saved list is still useful: say so quietly.
              <p className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-[12px] text-muted-foreground">
                No se pudo actualizar la lista; se muestra la última guardada.
              </p>
            ) : (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-5 text-sm">
                <p className="font-semibold text-destructive">No se pudo cargar la lista.</p>
                <p className="mt-1 text-muted-foreground">{error.message}</p>
              </div>
            ))}

          {data && (
            <div className="space-y-10">
              {filtered.map((g) => (
                <GroupSection key={g.name} group={g} epg={epg} onOpenChannel={openChannel} />
              ))}
              {filtered.length === 0 && (
                <div className="py-16 text-center text-sm text-muted-foreground">
                  <p>{query ? `Sin resultados para “${query}”.` : "Sin canales en este grupo."}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setActiveGroup(null);
                    }}
                    className="mt-3 cursor-pointer rounded-md border border-border px-3 py-1.5 text-[12px] text-foreground transition-colors hover:bg-secondary"
                  >
                    Quitar filtros
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
      {/* One panel for the whole page; keeps the last channel while it animates closed. */}
      {selected && (
        <ChannelScheduleSheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          channel={selected}
          programmes={resolveProgrammes(selected, epg)}
        />
      )}
    </div>
  );
}
