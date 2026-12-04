import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

@Service()
export class LeadGroupService {

  private readonly http = inject(HttpClient);

  private readonly URL = API_URL + "/group";

  public getGroupsResource() {
    return httpResource<LeadGroupEntity[]>(() => ({
      url: this.URL,
      method: 'GET'
    }));
  }

  public addLead(groupId: number, leadId: number): Observable<any> {
    return this.http.post(`${this.URL}/${groupId}/lead/${leadId}`, {});
  }

  public removeLead(groupId: number, leadId: number): Observable<any> {
    return this.http.delete(`${this.URL}/${groupId}/lead/${leadId}`);
  }

  public create(name: string): Observable<any> {
    return this.http.post(this.URL, name);
  }

  public getLead(groupId: number) {
    return this.http.get(`${this.URL}/${groupId}/lead`);
  }

  public delete(groupId: number): Observable<any> {
    return this.http.delete(`${this.URL}/${groupId}`);
  }
}

export interface LeadGroupEntity {
  id: number;
  name: string;
}
