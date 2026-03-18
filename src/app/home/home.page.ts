import { Component, AfterViewInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import * as maplibregl from 'maplibre-gl';
import { addProtocol } from 'maplibre-gl';
import { Protocol, PMTiles, FileSource } from 'pmtiles';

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
  private pmtilesProtocol!: Protocol;

  downloadProgress = 0;
  isOffline = false;
  isDownloading = false;

  ngAfterViewInit(): void {
    this.pmtilesProtocol = new Protocol();
    addProtocol('pmtiles', this.pmtilesProtocol.tile);

    this.map = new maplibregl.Map({
      container: this.mapContainer.nativeElement,
      center: [7.4, 51.5],
      zoom: 8,
      style: 'https://tiles.openfreemap.org/styles/liberty',
    });

    this.map.addControl(new maplibregl.NavigationControl(), 'top-right');

    this.resizeObserver = new ResizeObserver(() => this.map.resize());
    this.resizeObserver.observe(this.mapContainer.nativeElement);

    this.map.on('load', () => this.activateOfflineIfAvailable());
  }

  ngOnDestroy(): void {
    this.resizeObserver.disconnect();
    this.map.remove();
  }

  private async activateOfflineIfAvailable(): Promise<void> {
    try {
      const root = await navigator.storage.getDirectory();
      const fileHandle = await root.getFileHandle('nrw.pmtiles');
      await this.serveFromOpfs(fileHandle);
    } catch {
      // File not in OPFS yet — stay online
    }
  }

  async downloadNrw(): Promise<void> {
    if (this.isDownloading || this.isOffline) return;
    this.isDownloading = true;
    this.downloadProgress = 0;

    const srcUrl = 'http://localhost:3001/nrw.pmtiles';
    const response = await fetch(srcUrl);
    const contentLength = Number(response.headers.get('content-length') ?? 0);

    const root = await navigator.storage.getDirectory();
    const fileHandle = await root.getFileHandle('nrw.pmtiles', { create: true });
    const writable = await fileHandle.createWritable();

    const reader = response.body!.getReader();
    let received = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      await writable.write(value);
      received += value.byteLength;
      this.downloadProgress = contentLength ? received / contentLength : 0;
    }
    await writable.close();

    await this.serveFromOpfs(fileHandle);
    this.isDownloading = false;
  }

  private async serveFromOpfs(fileHandle: FileSystemFileHandle): Promise<void> {
    const file = await fileHandle.getFile();
    const pmtiles = new PMTiles(new FileSource(file));
    this.pmtilesProtocol.add(pmtiles);

    const style = this.map.getStyle();
    for (const id of Object.keys(style.sources)) {
      const src = style.sources[id] as any;
      if (src.type === 'vector') {
        src.url = 'pmtiles://nrw.pmtiles';
        delete src.tiles;
      }
    }
    this.map.setStyle(style, { diff: true });
    this.isOffline = true;
  }
}
