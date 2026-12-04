import { HttpClient, httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CompanyEmailFilter, ExecuteCampaignButton, FilterFormModel } from '../../shared';
import { LeadGroupService } from '../lead-group';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-email-search',
  imports: [
    MatListModule,
    MatIconModule,
    MatButtonModule,
    CompanyEmailFilter,
    ExecuteCampaignButton,
    MatProgressBarModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './lead.html',
  styleUrl: './lead.css'
})
export class Lead {

  private readonly snackbar = inject(MatSnackBar);
  private readonly http = inject(HttpClient);
  private readonly dialogService = inject(MatDialog);

  emailSearchFilter = signal<FilterFormModel>({
    emailExclude: [],
    emailInclude: [],
    lastIndex: 0,
    pageSize: 100,
    names: [],
    groupIdExclude: [],
  });
  lastIdHistory: number[] = [0];

  emailsResource = httpResource<EmailSearchResponse>(() => ({
    url: API_URL + '/lead/search',
    method: 'POST',
    body: this.emailSearchFilter(),
  }));

  onApplyFilter(filter: FilterFormModel): void {
    this.emailSearchFilter.update(() => {
      return { ...filter };
    });
    this.emailsResource.reload();
  }

  onNextPage() {
    const values = this.emailsResource.value();
    if (values && values.list) {
      const minId = Math.max(...values.list.map(c => c.id));
      this.updateFilterLastIndex(minId);
      this.lastIdHistory.push(minId);
    }
  }

  onPreviosPage() {
    const length = this.lastIdHistory.length;
    if (length == 0) {
      this.lastIdHistory.push(0);
    } else if (length == 1) {
      this.updateFilterLastIndex(0);
    } else if (length == 2) {
      this.lastIdHistory.pop();
      const last = this.lastIdHistory[0];
      this.updateFilterLastIndex(last);
    } else {
      this.lastIdHistory.pop();
      const last = this.lastIdHistory[this.lastIdHistory.length - 1];
      this.updateFilterLastIndex(last);
    }
  }

  private updateFilterLastIndex(index: number) {
    this.emailSearchFilter.update(filter => {
      return { ...filter, lastIndex: index };
    });
  }

  onDelete(id: number) {
    this.http.delete(`${API_URL}/lead/${id}`).subscribe({
      next: () => {
        this.snackbar.open("Excluido com sucesso!", "OK", { duration: 4000 });
        this.emailsResource.reload();
      },
      error: () => {
        this.snackbar.open("Erro ao excluir!", "OK", { duration: 4000 });
      }
    });
  }

  onAddLeadToGroup(lead: { id: number, email: string }): void {
    this.dialogService.open(AddLeadGroupDialog, {
      data: lead
    });
  }
}

interface EmailSearchResponse {
  total: number;
  list: { id: number, name?: string, email: string }[];
}

@Component({
  selector: 'app-add-lead-group-dialog',
  template: `
    <h2 mat-dialog-title>
      Add Lead to Group
    </h2>
    <mat-dialog-content>
      <div style="padding: 30px;">
        <p style="font-size: 1.2rem;">Add email {{ data.email }} to group:
      </div>
      <mat-form-field style="width: 100%;">
        <mat-label>Group</mat-label>
        <mat-select [(ngModel)]="selectedGroupId">
          @for (group of getGroupResource.value(); track group.id) {
            <mat-option [value]="group.id">{{ group.name }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button matButton (click)="onClose()">
        Close
      </button>
      <button matButton (click)="addLeadToGroup()" [showProgress]="isAddLoading">
        Add to group
        <div progressIndicator role="progressbar">
          Loading...
        </div>
      </button>
    </mat-dialog-actions>
  `,
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatSelectModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    FormsModule
  ]
})
class AddLeadGroupDialog {

  private readonly dialogRef = inject(MatDialogRef<AddLeadGroupDialog>);
  readonly data = inject<{ id: number, email: string }>(MAT_DIALOG_DATA);
  private readonly groupService = inject(LeadGroupService);
  private readonly snackbarService = inject(MatSnackBar);

  selectedGroupId: number = 0;
  isAddLoading: boolean = false;

  getGroupResource = this.groupService.getGroupsResource();

  addLeadToGroup() {
    this.isAddLoading = true;
    this.groupService.addLead(this.selectedGroupId, this.data.id).subscribe({
      next: () => {
        this.isAddLoading = false;
        this.snackbarService.open(`Success to add ${this.data.email} to group`, "Ok");
        this.dialogRef.close();
      },
      error: () => {
        this.isAddLoading = false;
        this.snackbarService.open(`Error to add lead to group`, "Ok");
      }
    });
  }

  onClose() {
    this.dialogRef.close();
  }
}

