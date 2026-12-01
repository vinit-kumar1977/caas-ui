import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed, MapPin, Plus, X } from "lucide-react";
import moduleApi from "@/services/moduleApi";
import { useCommon } from "@/context/CommonContext";
import { useAccess } from "@/hooks/useAccess";
import { HOME } from "@/routes/webRoutes";
import DynamicModuleModal from "@/pages/dynamicModule/DynamicModuleModal";
import { getRecordsList } from "@/pages/dynamicModule/recordUtils";

const RECORD_LIMIT = 500;
const PALETTE = ["#2563EB", "#DC2626", "#16A34A", "#9333EA", "#EA580C", "#0891B2", "#CA8A04", "#DB2777"];
const DEFAULT_CENTER = [20.5937, 78.9629];

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const toCoords = (value) => {
  if (!value || typeof value !== "object") return null;
  const lat = parseFloat(value.lat);
  const lng = parseFloat(value.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return [lat, lng];
};

const pinIcon = (color) =>
  L.divIcon({
    className: "",
    iconSize: [28, 36],
    iconAnchor: [14, 34],
    popupAnchor: [0, -32],
    html: `<svg width="28" height="36" viewBox="0 0 28 36" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 0C6.3 0 0 6.2 0 13.9 0 24 14 36 14 36s14-12 14-22.1C28 6.2 21.7 0 14 0z" fill="${color}" stroke="#fff" stroke-width="2"/>
      <circle cx="14" cy="14" r="5" fill="#fff"/></svg>`,
  });

const displayValue = (value) => {
  if (value === undefined || value === null || value === "") return "-";
  if (Array.isArray(value)) return value.map((v) => (typeof v === "object" ? v?.label ?? JSON.stringify(v) : v)).join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return value.label ?? JSON.stringify(value);
  return String(value);
};

// Flatten a structured form into its fields; geolocation fields are what the map plots.
const getFields = (schema) =>
  (schema?.sections || []).flatMap((s) => (s.tabs || []).flatMap((t) => t.fields || []));

const MapViewPage = () => {
  const [params, setParams] = useSearchParams();
  const createParam = params.get("create") || "";
  const createdOnce = useRef("");
  const formIds = useMemo(() => (params.get("forms") || "").split(",").filter(Boolean), [params]);
  const moduleSlug = params.get("module") || "";
  const title = params.get("title") || "Map view";

  const { openModal, setBreadcrumbs } = useCommon();
  const { canForm } = useAccess();

  const mapEl = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const draftRef = useRef(null);
  const editRef = useRef(() => {});
  const [draft, setDraft] = useState(null); // { lat, lng } picked on the map
  const [createFormId, setCreateFormId] = useState("");

  useEffect(() => {
    setBreadcrumbs([{ href: HOME, label: "Home" }, { href: null, label: title }]);
  }, [setBreadcrumbs, title]);

  // Same query keys as DynamicModulePage / useFetchModule, so cached schemas and records are reused.
  const schemaQueries = useQueries({
    queries: formIds.map((id) => ({
      queryKey: [`forms/${id}/structured`, {}],
      queryFn: async () => (await moduleApi.get(`/forms/${id}/structured`)).data,
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    })),
  });
  const recordQueries = useQueries({
    queries: formIds.map((id) => ({
      queryKey: [`form-records/${id}`, { page: 1, limit: RECORD_LIMIT }],
      queryFn: async () =>
        (await moduleApi.get(`/form-records/${id}`, { params: { page: 1, limit: RECORD_LIMIT } })).data,
      staleTime: 30 * 1000,
      refetchOnWindowFocus: false,
    })),
  });

  const isLoading = schemaQueries.some((q) => q.isLoading) || recordQueries.some((q) => q.isLoading);

  // One entry per form: its schema, its geolocation fields and the records that have coordinates.
  const forms = useMemo(
    () =>
      formIds.map((id, i) => {
        const schema = schemaQueries[i]?.data?.data;
        const fields = getFields(schema);
        const geoFields = fields.filter((f) => f.fieldType === "geolocation");
        const labelFields = fields.filter((f) => f.fieldType !== "geolocation").slice(0, 5);
        const rawRecords = getRecordsList(recordQueries[i]?.data) || [];
        const total = recordQueries[i]?.data?.meta?.pagination?.totalRecord ?? rawRecords.length;
        const points = [];
        rawRecords.forEach((record) => {
          const values = { ...record, ...(record.dataJson || {}) };
          geoFields.forEach((g) => {
            const coords = toCoords(values[g.key]);
            if (coords) points.push({ record, values, coords, geoLabel: g.displayName });
          });
        });
        return { id, schema, geoFields, labelFields, points, total, color: PALETTE[i % PALETTE.length] };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [formIds, schemaQueries.map((q) => q.dataUpdatedAt).join(), recordQueries.map((q) => q.dataUpdatedAt).join()]
  );

  const creatable = forms.filter(
    (f) => f.geoFields.length > 0 && canForm({ slug: moduleSlug }, { id: f.id, slug: f.id }, "create")
  );
  const totalPoints = forms.reduce((n, f) => n + f.points.length, 0);

  useEffect(() => {
    if (!createFormId || !creatable.some((f) => f.id === createFormId)) setCreateFormId(creatable[0]?.id || "");
  }, [creatable.map((f) => f.id).join()]); // eslint-disable-line react-hooks/exhaustive-deps

  editRef.current = (form, record) => {
    if (!canForm({ slug: moduleSlug }, { id: form.id, slug: form.id }, "update")) return;
    openModal("DYNAMIC_FORM_CREATE", { moduleSlug, formSlug: form.id, formId: form.id, schema: form.schema, recordId: record.id });
  };

  // Arrived from the Map menu by clicking a form: open that form's create dialog over the map.
  useEffect(() => {
    if (!createParam || createdOnce.current === createParam) return;
    const form = forms.find((f) => f.id === createParam);
    if (!form?.schema) return;
    createdOnce.current = createParam;
    openModal("DYNAMIC_FORM_CREATE", { moduleSlug, formSlug: form.id, formId: form.id, schema: form.schema });
    const next = new URLSearchParams(params);
    next.delete("create");
    setParams(next, { replace: true });
  }, [createParam, forms]); // eslint-disable-line react-hooks/exhaustive-deps

  // Create the map once.
  useEffect(() => {
    const map = L.map(mapEl.current, { center: DEFAULT_CENTER, zoom: 5, zoomControl: true });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    map.on("click", (e) => setDraft({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) }));
    mapRef.current = map;

    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(mapEl.current);
    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Draw record markers.
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();
    const bounds = [];

    forms.forEach((form) => {
      form.points.forEach(({ record, values, coords, geoLabel }) => {
        const marker = L.marker(coords, { icon: pinIcon(form.color) });
        const rows = form.labelFields
          .map(
            (f) =>
              `<div style="display:flex;gap:8px;font-size:12px;line-height:1.5"><span style="color:#64748b;min-width:80px">${escapeHtml(
                f.displayName
              )}</span><span style="font-weight:500">${escapeHtml(displayValue(values[f.key]))}</span></div>`
          )
          .join("");
        const box = L.DomUtil.create("div");
        box.style.minWidth = "200px";
        box.innerHTML = `<div style="font-weight:700;font-size:13px;margin-bottom:4px;color:${form.color}">${escapeHtml(
          form.schema?.displayName || "Record"
        )}</div>${rows}<div style="font-size:11px;color:#64748b;margin-top:6px">${escapeHtml(geoLabel)}: ${coords[0].toFixed(
          5
        )}, ${coords[1].toFixed(5)}</div>`;
        if (canForm({ slug: moduleSlug }, { id: form.id, slug: form.id }, "update")) {
          const btn = L.DomUtil.create("button", "", box);
          btn.type = "button";
          btn.textContent = "Edit record";
          btn.style.cssText =
            "margin-top:8px;padding:4px 10px;font-size:12px;font-weight:600;border-radius:6px;background:#2563EB;color:#fff;border:0;cursor:pointer";
          btn.addEventListener("click", () => editRef.current(form, record));
        }
        marker.bindPopup(box);
        marker.addTo(layer);
        bounds.push(coords);
      });
    });

    if (bounds.length === 1) map.setView(bounds[0], 15);
    else if (bounds.length > 1) map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
  }, [forms, moduleSlug]); // eslint-disable-line react-hooks/exhaustive-deps

  // Marker for the location picked for a new record.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (draftRef.current) {
      draftRef.current.remove();
      draftRef.current = null;
    }
    if (draft) {
      draftRef.current = L.circleMarker([draft.lat, draft.lng], {
        radius: 9,
        color: "#fff",
        weight: 3,
        fillColor: "#F59E0B",
        fillOpacity: 1,
      }).addTo(map);
    }
  }, [draft]);

  const locateMe = () => mapRef.current?.locate({ setView: true, maxZoom: 16 });

  const addRecordHere = () => {
    const form = creatable.find((f) => f.id === createFormId);
    if (!form || !draft) return;
    openModal("DYNAMIC_FORM_CREATE", {
      moduleSlug,
      formSlug: form.id,
      formId: form.id,
      schema: form.schema,
      // Location picked on the map pre-fills the form's first geolocation field.
      prefill: { [form.geoFields[0].key]: { lat: String(draft.lat), lng: String(draft.lng) } },
    });
    setDraft(null);
  };

  return (
    <div className="flex flex-col h-full min-h-[480px]">
      <div className="flex flex-wrap items-center gap-3 px-4 py-2 border-b border-border bg-background">
        <MapPin className="w-4 h-4 text-primary" />
        <h1 className="text-sm font-semibold">{title}</h1>
        <span className="text-xs text-muted-foreground">
          {isLoading ? "Loading records..." : `${totalPoints} location${totalPoints === 1 ? "" : "s"} on map`}
        </span>
        <div className="flex flex-wrap items-center gap-3 ml-auto">
          {forms.map((f) => (
            <span key={f.id} className="flex items-center gap-1.5 text-xs">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: f.color }} />
              {f.schema?.displayName || "Form"} ({f.points.length})
              {f.schema && f.geoFields.length === 0 && <span className="text-muted-foreground">- no location field</span>}
              {f.total > RECORD_LIMIT && <span className="text-amber-600">- first {RECORD_LIMIT} of {f.total}</span>}
            </span>
          ))}
          <button
            type="button"
            onClick={locateMe}
            className="flex items-center gap-1 px-2 py-1 text-xs border border-border rounded-md hover:bg-muted"
          >
            <LocateFixed className="w-3 h-3" /> My location
          </button>
        </div>
      </div>

      <div className="relative flex-1">
        <div ref={mapEl} className="absolute inset-0 z-0" />

        {formIds.length === 0 && (
          <div className="absolute inset-x-0 top-4 z-[500] mx-auto w-fit rounded-md bg-background/95 px-4 py-2 text-sm shadow ring-1 ring-border">
            Pick a form from the Map menu in the top bar.
          </div>
        )}

        {draft && (
          <div className="absolute bottom-4 left-1/2 z-[500] flex -translate-x-1/2 flex-wrap items-center gap-2 rounded-lg bg-background px-3 py-2 text-xs shadow-lg ring-1 ring-border">
            <span className="font-medium">
              {draft.lat}, {draft.lng}
            </span>
            {creatable.length > 0 ? (
              <>
                {creatable.length > 1 && (
                  <select
                    value={createFormId}
                    onChange={(e) => setCreateFormId(e.target.value)}
                    className="h-7 rounded-md border border-input bg-background px-2"
                  >
                    {creatable.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.schema?.displayName}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={addRecordHere}
                  className="flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 font-semibold text-primary-foreground"
                >
                  <Plus className="w-3 h-3" /> Add record here
                </button>
              </>
            ) : (
              <span className="text-muted-foreground">No form here lets you add records with a location.</span>
            )}
            <button type="button" onClick={() => setDraft(null)} aria-label="Clear location" className="p-1 hover:text-red-500">
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      <DynamicModuleModal />
    </div>
  );
};

export default MapViewPage;