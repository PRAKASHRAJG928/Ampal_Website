import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface QualityCheck {
  testName: string;
  status: string;
  description: string;
}

export interface ProductQualityCheckResponse {
  modelNumber: string;
  serialNumber: string;
  manufactureDate: string;
  qualityChecks: QualityCheck[];
}

@Injectable({
  providedIn: 'root'
})
export class QualityReportService {

  private apiUrl = 'http://localhost:8080/api/unit';

  constructor(private http: HttpClient) { }

  getReport(serialNumber: string): Observable<ProductQualityCheckResponse> {
    return this.http.get<ProductQualityCheckResponse>(`${this.apiUrl}/quality-checks/${serialNumber}`);
  }
}
