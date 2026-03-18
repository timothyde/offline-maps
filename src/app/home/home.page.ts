import { Component, AfterViewInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import * as maplibregl from 'maplibre-gl';
import { PMTiles, Protocol } from 'pmtiles';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer') mapContainer!: ElementRef<HTMLDivElement>;

  private map!: maplibregl.Map;
  private resizeObserver!: ResizeObserver;

  async ngAfterViewInit(): Promise<void> {
    const protocol = new Protocol();
    maplibregl.addProtocol('pmtiles', protocol.tile);

    const bareUrl = `${window.location.origin}/assets/nrw.pmtiles`;
    const pmtiles = new PMTiles(bareUrl);
    await pmtiles.getHeader();
    protocol.add(pmtiles);

    const tilesUrl = `pmtiles://${bareUrl}`;

    this.map = new maplibregl.Map({
      container: this.mapContainer.nativeElement,
      center: [7.4, 51.5],
      zoom: 8,
      style: this.buildStyle(tilesUrl),
    });

    this.map.addControl(new maplibregl.NavigationControl(), 'top-right');

    this.resizeObserver = new ResizeObserver(() => this.map.resize());
    this.resizeObserver.observe(this.mapContainer.nativeElement);
  }

  ngOnDestroy(): void {
    this.resizeObserver.disconnect();
    this.map.remove();
  }

  private buildStyle(tilesUrl: string): maplibregl.StyleSpecification {
    return {
      version: 8,
      glyphs: `${window.location.origin}/assets/fonts/{fontstack}/{range}.pbf`,
      sources: {
        openmaptiles: {
          type: 'vector',
          url: tilesUrl,
        },
      },
      layers: [
        // Background
        { id: 'background', type: 'background', paint: { 'background-color': '#f5f0eb' } },

        // Water
        {
          id: 'water',
          type: 'fill',
          source: 'openmaptiles',
          'source-layer': 'water',
          paint: { 'fill-color': '#a8d0e6' },
        },
        {
          id: 'waterway',
          type: 'line',
          source: 'openmaptiles',
          'source-layer': 'waterway',
          paint: { 'line-color': '#a8d0e6', 'line-width': 1 },
        },

        // Landcover
        {
          id: 'landcover-grass',
          type: 'fill',
          source: 'openmaptiles',
          'source-layer': 'landcover',
          filter: ['in', 'class', 'grass', 'meadow', 'farmland', 'farmyard'],
          paint: { 'fill-color': '#e8f0d8' },
        },
        {
          id: 'landcover-wood',
          type: 'fill',
          source: 'openmaptiles',
          'source-layer': 'landcover',
          filter: ['in', 'class', 'wood', 'forest'],
          paint: { 'fill-color': '#c8ddb0' },
        },

        // Landuse
        {
          id: 'landuse-residential',
          type: 'fill',
          source: 'openmaptiles',
          'source-layer': 'landuse',
          filter: ['in', 'class', 'residential', 'suburb', 'neighbourhood'],
          paint: { 'fill-color': '#ede8e0' },
        },
        {
          id: 'landuse-commercial',
          type: 'fill',
          source: 'openmaptiles',
          'source-layer': 'landuse',
          filter: ['==', 'class', 'commercial'],
          paint: { 'fill-color': '#f0e8d8' },
        },
        {
          id: 'landuse-industrial',
          type: 'fill',
          source: 'openmaptiles',
          'source-layer': 'landuse',
          filter: ['==', 'class', 'industrial'],
          paint: { 'fill-color': '#e8e0d8' },
        },

        // Parks
        {
          id: 'park',
          type: 'fill',
          source: 'openmaptiles',
          'source-layer': 'park',
          paint: { 'fill-color': '#d0e8b8', 'fill-opacity': 0.7 },
        },

        // Buildings
        {
          id: 'building',
          type: 'fill',
          source: 'openmaptiles',
          'source-layer': 'building',
          minzoom: 13,
          paint: { 'fill-color': '#d8d0c8', 'fill-outline-color': '#c8c0b8' },
        },

        // Transportation — low zoom
        {
          id: 'road-motorway-casing',
          type: 'line',
          source: 'openmaptiles',
          'source-layer': 'transportation',
          filter: ['==', 'class', 'motorway'],
          paint: { 'line-color': '#e09020', 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 2, 14, 10] },
          layout: { 'line-join': 'round', 'line-cap': 'round' },
        },
        {
          id: 'road-motorway',
          type: 'line',
          source: 'openmaptiles',
          'source-layer': 'transportation',
          filter: ['==', 'class', 'motorway'],
          paint: { 'line-color': '#f8c040', 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 1, 14, 7] },
          layout: { 'line-join': 'round', 'line-cap': 'round' },
        },
        {
          id: 'road-primary',
          type: 'line',
          source: 'openmaptiles',
          'source-layer': 'transportation',
          filter: ['in', 'class', 'primary', 'trunk'],
          paint: { 'line-color': '#f8e080', 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1, 14, 6] },
          layout: { 'line-join': 'round', 'line-cap': 'round' },
        },
        {
          id: 'road-secondary',
          type: 'line',
          source: 'openmaptiles',
          'source-layer': 'transportation',
          filter: ['==', 'class', 'secondary'],
          minzoom: 9,
          paint: { 'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 9, 0.5, 14, 4] },
          layout: { 'line-join': 'round', 'line-cap': 'round' },
        },
        {
          id: 'road-minor',
          type: 'line',
          source: 'openmaptiles',
          'source-layer': 'transportation',
          filter: ['in', 'class', 'tertiary', 'minor', 'service'],
          minzoom: 12,
          paint: { 'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 0.5, 14, 2] },
          layout: { 'line-join': 'round', 'line-cap': 'round' },
        },

        // Boundaries
        {
          id: 'boundary-country',
          type: 'line',
          source: 'openmaptiles',
          'source-layer': 'boundary',
          filter: ['==', 'admin_level', 2],
          paint: { 'line-color': '#9090a0', 'line-width': 1.5, 'line-dasharray': [4, 2] },
        },
        {
          id: 'boundary-state',
          type: 'line',
          source: 'openmaptiles',
          'source-layer': 'boundary',
          filter: ['==', 'admin_level', 4],
          paint: { 'line-color': '#b0b0c0', 'line-width': 1, 'line-dasharray': [3, 2] },
        },

        // Labels — places
        {
          id: 'place-city',
          type: 'symbol',
          source: 'openmaptiles',
          'source-layer': 'place',
          filter: ['in', 'class', 'city', 'town'],
          layout: {
            'text-field': ['coalesce', ['get', 'name:de'], ['get', 'name']],
            'text-font': ['Noto Sans Regular'],
            'text-size': ['interpolate', ['linear'], ['zoom'], 6, 10, 12, 14],
            'text-anchor': 'center',
          },
          paint: { 'text-color': '#333333', 'text-halo-color': '#f5f0eb', 'text-halo-width': 1.5 },
        },
        {
          id: 'place-village',
          type: 'symbol',
          source: 'openmaptiles',
          'source-layer': 'place',
          filter: ['in', 'class', 'village', 'suburb'],
          minzoom: 11,
          layout: {
            'text-field': ['coalesce', ['get', 'name:de'], ['get', 'name']],
            'text-font': ['Noto Sans Regular'],
            'text-size': 11,
          },
          paint: { 'text-color': '#555555', 'text-halo-color': '#f5f0eb', 'text-halo-width': 1.5 },
        },

        // Road labels
        {
          id: 'road-label',
          type: 'symbol',
          source: 'openmaptiles',
          'source-layer': 'transportation_name',
          minzoom: 13,
          layout: {
            'text-field': ['get', 'name'],
            'text-font': ['Noto Sans Regular'],
            'text-size': 10,
            'symbol-placement': 'line',
          },
          paint: { 'text-color': '#666666', 'text-halo-color': '#ffffff', 'text-halo-width': 1 },
        },
      ],
    };
  }
}
