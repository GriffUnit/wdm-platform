"use client";
import { useState } from "react";
import countries from "./world-map.json";
import {
  countryTotals,
  countryColors,
  type LocationRow,
} from "./analytics-model";
export default function ReaderMap({ locations }: { locations: LocationRow[] }) {
  const [selected, setSelected] = useState("");
  const totals = countryTotals(locations);
  const views = new Map(totals),
    colors = countryColors(locations);
  const known = new Set(countries.map((c) => c.code));
  const unmapped = locations
    .filter((r) => !known.has(r.country))
    .reduce((n, r) => n + Number(r.views), 0);
  const active = countries.find((c) => c.code === selected);
  return (
    <section className="reader-map" aria-label="Reader locations by country">
      <div className="map-caption">
        <p>Page views by country · Last 30 days</p>
        <p role="status">
          {active
            ? `${active.name}: ${views.get(active.code) || 0} views`
            : "Select or hover over a country to see its views."}
        </p>
      </div>
      <svg
        viewBox="0 0 1000 500"
        role="group"
        aria-label="World map. Deeper green indicates more page views."
        className="world-map"
      >
        {countries.map((c) => (
          <path
            key={c.code + c.name}
            d={c.path}
            fill={colors.get(c.code) || "#e4e8e1"}
            stroke="#fff"
            strokeWidth="0.6"
            fillRule="evenodd"
            tabIndex={views.has(c.code) ? 0 : undefined}
            role="img"
            aria-label={`${c.name}: ${views.get(c.code) || 0} views`}
            onMouseEnter={() => setSelected(c.code)}
            onFocus={() => setSelected(c.code)}
            onClick={() => setSelected(c.code)}
          >
            <title>
              {c.name}: {views.get(c.code) || 0} views
            </title>
          </path>
        ))}
      </svg>
      <div className="map-legend">
        <span>
          <i style={{ background: "#e4e8e1" }} />
          No views
        </span>
        <span>
          Fewer <i className="map-gradient" /> More views
        </span>
      </div>
      {unmapped > 0 && (
        <p className="map-note">
          {unmapped} views have an unknown or unmapped location and remain in
          the table below.
        </p>
      )}
      {!totals.length && <p>No country locations recorded yet.</p>}
      <p className="map-note">
        Colours rank country totals from the same table below. Tied totals share
        a colour. Map data:{" "}
        <a
          href="https://www.naturalearthdata.com/about/terms-of-use/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Natural Earth
        </a>
        .
      </p>
    </section>
  );
}
