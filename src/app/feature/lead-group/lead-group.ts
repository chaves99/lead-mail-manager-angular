import { httpResource } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ConfirmationDialog, ExecuteCampaignButton } from '../../shared';
import { LeadGroupEntity, LeadGroupService } from './lead-group.service';

@Component({
  selector: 'app-lead-group',
  templateUrl: './lead-group.html',
  imports: [
    MatListModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    FormsModule,
    MatMenuModule,
    MatIconModule,
    MatProgressSpinnerModule
  ]
})
export class LeadGroup implements OnInit {

  private readonly leadGroupService = inject(LeadGroupService);
  private readonly snackbarService = inject(MatSnackBar);
  private readonly dialogService = inject(MatDialog);

  newGroupInput = '';

  isSavingGroup = false;

  getGroupResource = this.leadGroupService.getGroupsResource();

  ngOnInit(): void {
  }

  onSaveNewGroup() {
    this.isSavingGroup = true;
    this.leadGroupService.create(this.newGroupInput).subscribe({
      next: () => {
        this.snackbarService.open("Group created succesfully.", "Ok", {
          duration: 4000
        });
        this.getGroupResource.reload();
        this.newGroupInput = '';
        this.isSavingGroup = false;
      },
      error: () => {
        this.snackbarService.open("Erro to create group.", "Ok", { duration: 4000 });
        this.isSavingGroup = false;
      },
    });
  }

  onOpenDetail(group: LeadGroupEntity): void {
    this.dialogService.open(GroupDetailDialog, {
      data: group
    });
  }

  onDelete(group: LeadGroupEntity) {
    const ref = this.dialogService.open(ConfirmationDialog, {
      data: {
        title: 'Delete group',
        text: `Do you really want to delete ${group.name}?`,
        confirmationButton: 'Delete',
        cancelButton: 'Cancel'
      }
    });

    ref.afterClosed().subscribe(data => {
      if (data) {
        this.leadGroupService.delete(group.id).subscribe({
          next: () => {
            this.snackbarService.open("Group deleted succesfully!", "Ok", { duration: 4000 });
            this.getGroupResource.reload();
          },
          error: () => {
            this.snackbarService.open("Error deleting group!", "Ok", { duration: 4000 });
          }
        });
      }
    })

  }
}


@Component({
  selector: 'app-group-detail-dialog',
  template: `
    <h2 mat-dialog-title>{{ data.name }} - {{ data.id }}</h2>
    <mat-dialog-content>
      @if (resource.isLoading()) {
        <mat-spinner></mat-spinner>
      } @else {
        <app-execute-campaign-button [limitFieldRequired]="false" [leadIds]="this.resource.value()!.map(l => l.id)"></app-execute-campaign-button>
        <mat-list role="list">
          @for(lead of this.resource.value(); track $index) {
            <mat-list-item role="listitem" style="border: 2px solid var(--mat-sys-on-primary); margin-bottom: 3px; border-radius: 10px;">
              {{ lead.email }}
              <div matListItemMeta>
                <button matIconButton [matMenuTriggerFor]="menu">
                  <mat-icon>more_vert</mat-icon>
                </button>
                <mat-menu #menu="matMenu">
                  <button mat-menu-item (click)="onRemove(lead.id)">
                    <mat-icon>delete</mat-icon>
                    Remove
                  </button>
                </mat-menu>
              </div>
            </mat-list-item>
          } @empty {
            No Leads!
          }
        </mat-list>
      }
    </mat-dialog-content>
    <mat-dialog-actions>
      <button matButton (click)="onClose()">Close</button>
    </mat-dialog-actions>
  `,
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatListModule,
    MatIconModule,
    MatMenuModule,
    ExecuteCampaignButton
  ]
})
class GroupDetailDialog {
  private readonly dialogRef = inject(MatDialogRef<GroupDetailDialog>);
  readonly data = inject<LeadGroupEntity>(MAT_DIALOG_DATA);
  private readonly groupService = inject(LeadGroupService);
  private readonly snackbarService = inject(MatSnackBar);

  resource = httpResource<{ id: number, email: string, name: string }[]>(() => ({
    url: API_URL + "/group/" + this.data.id + "/lead",
    method: 'GET',
  }));

  onRemove(leadId: number) {
    this.groupService.removeLead(this.data.id, leadId).subscribe({
      next: () => {
        this.snackbarService.open("Lead removed succesfully!", "Ok", { duration: 4000 });
        this.resource.reload();
      },
      error: () => {
        this.snackbarService.open("Error removing lead!", "Ok", { duration: 4000 });
      }
    });
  }

  onClose() {
    this.dialogRef.close();
  }
}

