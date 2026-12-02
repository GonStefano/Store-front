import { Component, computed, input, output } from '@angular/core';
import { PageMetada } from '../../models/page.model';

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.html',
})
export class Pagination {
  page = input.required<PageMetada>();
  itemLabel = input('elementos');
  pageChange = output<number>();

  isFirst = computed(() => this.page().number === 0);
  isLast = computed(() => this.page().number + 1 >= this.page().totalPages);
}
