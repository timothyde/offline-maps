import { Component, AfterViewInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import * as maplibregl from 'maplibre-gl';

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

  ngAfterViewInit(): void {
    this.map = new maplibregl.Map({
      container: this.mapContainer.nativeElement,
      center: [7.4, 51.5],
      zoom: 8,
      style: 'https://tiles.openfreemap.org/styles/liberty',
    });

    this.map.addControl(new maplibregl.NavigationControl(), 'top-right');

    this.resizeObserver = new ResizeObserver(() => this.map.resize());
    this.resizeObserver.observe(this.mapContainer.nativeElement);
  }

  ngOnDestroy(): void {
    this.resizeObserver.disconnect();
    this.map.remove();
  }

}
