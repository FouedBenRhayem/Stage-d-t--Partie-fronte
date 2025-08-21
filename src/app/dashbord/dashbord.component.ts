import { Component } from '@angular/core';
import { FraudResponse, FraudService } from '../Service/fraud.service';
import {
  ApexChart,
  ApexLegend,
  ApexResponsive,
  ApexNonAxisChartSeries,
} from 'ng-apexcharts';

@Component({
  selector: 'app-dashbord',
  templateUrl: './dashbord.component.html',
  styleUrls: ['./dashbord.component.css']
})
export class DashbordComponent {   // ⬅️ NOM EXACT ATTENDU

  // ApexCharts config (donut)
  donutSeries: ApexNonAxisChartSeries = [0, 0];
  donutLabels: string[] = ['Fraud', 'Normal'];
  donutChart: ApexChart = { type: 'donut', height: 320 };
  donutLegend: ApexLegend = { position: 'bottom' };
  donutResponsive: ApexResponsive[] = [
    { breakpoint: 576, options: { chart: { height: 280 }, legend: { position: 'bottom' } } }
  ];

  constructor(private api: FraudService) {}

  file?: File;
  res?: FraudResponse;
  loading = false;
  error = '';

  onFile(e: Event) {
    this.error = '';
    this.res = undefined;
    const input = e.target as HTMLInputElement;
    this.file = input.files?.[0] ?? undefined;
  }

  send() {
    if (!this.file) return;
    this.loading = true;
    this.api.predictFile(this.file).subscribe({
      next: (r: FraudResponse) => {
        this.res = r;
        this.donutSeries = [r.summary.fraud, r.summary.normal]; // MAJ donut
        this.loading = false;
      },
      error: err => {
        this.error = typeof err?.error === 'string' ? err.error : JSON.stringify(err?.error ?? err);
        this.loading = false;
      }
    });
  }
}
