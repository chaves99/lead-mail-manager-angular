import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-confirmation-dialog',
  template: `
    <h2 mat-dialog-title>{{ this.data.title ?? 'Confirmation'}}</h2>
    <mat-dialog-content>
      <p>
        {{ this.data.text }}
      </p>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button matButton (click)="onClose()">{{ this.data.cancelButton ?? 'Close' }}</button>
      <button matButton (click)="onConfirm()">{{this.data.confirmationButton ?? 'Confirm'}}</button>
    </mat-dialog-actions>
  `,
  imports: [
    MatButtonModule,
    MatDialogModule
  ]
})
export class ConfirmationDialog {

  private readonly dialogRef = inject(MatDialogRef<ConfirmationDialog>);
  readonly data = inject<ConfirmationDialogData>(MAT_DIALOG_DATA);

  onConfirm() {
    this.dialogRef.close(true);
  }

  onClose() {
    this.dialogRef.close();
  }
}

export interface ConfirmationDialogData {
  title?: string;
  text: string;
  confirmationButton?: string;
  cancelButton?: string;
}
