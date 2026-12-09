import { Component, input, output } from '@angular/core';
import { LucideX } from '@lucide/angular';

@Component({
  imports: [LucideX],
  selector: 'app-modal',
  templateUrl: './modal.html',
})
export class Modal {
  isOpen = input<boolean>(false);
  title = input<string>('');
  description = input<string>('');
  close = output<void>();
}
