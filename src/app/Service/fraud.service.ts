import { Injectable } from '@angular/core';
import { HttpClient, HttpEventType } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, filter } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface FraudSummary {
  total: number;
  fraud: number;
  normal: number;
  fraud_rate: number;
}
export interface FraudPreviewRow {
  row: number;
  score: number;
  prediction: number; // -1 or 1
}
export interface FraudResponse {
metrics: any;
  summary: FraudSummary;
  preview: FraudPreviewRow[];
}

@Injectable({ providedIn: 'root' })
export class FraudService {
  private base = environment.apiBase;
  constructor(private http: HttpClient) {}

  health(): Observable<any> {
    return this.http.get(`${this.base}/health`);
  }

  // upload CSV (multipart)
  predictFile(file: File): Observable<FraudResponse> {
    const form = new FormData();
    form.append('file', file);

    return this.http.post<FraudResponse>(`${this.base}/predict-file`, form);
  }

  // (option) avec progression d’upload
  predictFileWithProgress(file: File): Observable<number | FraudResponse> {
    const form = new FormData();
    form.append('file', file);

    return this.http.post(`${this.base}/predict-file`, form, {
      reportProgress: true,
      observe: 'events'
    }).pipe(
      filter(e => e.type === HttpEventType.UploadProgress || e.type === HttpEventType.Response),
      map(e => {
        if (e.type === HttpEventType.UploadProgress && e.total) {
          return Math.round(100 * e.loaded / e.total);
        }
        return (e as any).body as FraudResponse;
      })
    );
  }
}
