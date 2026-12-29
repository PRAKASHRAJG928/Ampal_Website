import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { ChartConfiguration, ChartOptions, ChartType } from 'chart.js';
import { ChartData } from 'chart.js';

import { QualityReportService } from '../services/quality-report.service';

interface QualityCheck {
  testName: string;
  status: string;
  description: string;
}

interface ProductQualityCheckResponse {
  modelNumber: string;
  serialNumber: string;
  manufactureDate: string;
  qualityChecks: QualityCheck[];
}

@Component({
  selector: 'app-quality-report',
  templateUrl: './quality-report.component.html',
  styleUrls: ['./quality-report.component.scss']
})
export class QualityReportComponent implements OnInit {
  temperatureChartLabels: string[] = ['0 min', '10 min', '20 min', '30 min', '40 min', '50 min'];

  report: ProductQualityCheckResponse | null = null;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private reportService: QualityReportService
  ) {}

  ngOnInit(): void {
    const serialNumber = this.route.snapshot.paramMap.get('serialNumber');
    if (serialNumber) {
      this.fetchReport(serialNumber);
    }
  }




  fetchReport(serialNumber: string): void {
    this.reportService.getReport(serialNumber).subscribe({
      next: (data) => this.report = data,
      error: (err) => this.errorMessage = 'No report found or server error.'
    });
  }
 
  temperatureChartData = {
  labels: ['0 min', '10 min', '20 min', '30 min', '40 min', '50 min'],
  datasets: [
    {
      label: 'Temp (°C)',
      data: [24, 18, 13, 8, 3, -2],
      borderColor: '#6366F1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      pointBackgroundColor: '#6366F1',
      tension: 0.4,
      fill: true
    }
  ]
};

temperatureChartOptions = {
  responsive: true,
  scales: {
    y: {
      beginAtZero: false,
      ticks: { color: '#6B7280' }
    },
    x: {
      ticks: { color: '#6B7280' }
    }
  },
  plugins: {
    legend: { display: false },
    tooltip: { enabled: true }
  }
};

getCardColor(index: number): string {
  const classes = [
    'bg-pastel-blue',
    'bg-pastel-pink',
    'bg-pastel-yellow',
    'bg-pastel-purple',
    'bg-pastel-green'
  ];
  return classes[index % classes.length];
}

 
}

