"use client";

import dynamic from 'next/dynamic';
import type { LeafletMapProps } from './LeafletMap';

const LeafletMap = dynamic(() => import('./LeafletMap'), { ssr: false });

export default function DynamicMap(props: any) {
  return <LeafletMap {...props} />;
}
