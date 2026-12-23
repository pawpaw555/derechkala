"use client";
import dynamic from "next/dynamic";
import MapLoading from "../lib/MapLoading";
import { STATIONS } from "../lib/data";
import { useTheme } from "../lib/useTheme";
import { useNearestStation } from "../lib/useNearestStation";
import NearestStationFinder from "../lib/NearestStationFinder";

const Map = dynamic(() => import("../lib/Map"), { ssr: false, loading: () => <MapLoading pickPoint /> });

export default function MapClient() {
  const { t } = useTheme();
  const finder = useNearestStation();

  return (
    <>
      <NearestStationFinder finder={finder} />

      <div style={{ borderRadius: 14, overflow: "hidden", border: `1px solid ${t.border}`, marginBottom: 24, boxShadow: t.shadow }}>
        <Map
          stations={STATIONS}
          userLoc={finder.userLoc}
          userLocName={finder.placeName}
          fromStation={null}
          toStation={null}
          route={finder.route}
          pickPoint
        />
      </div>
    </>
  );
}
