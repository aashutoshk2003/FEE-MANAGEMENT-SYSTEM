import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filter',
  standalone: true
})
export class FilterPipe implements PipeTransform {

  transform(items: any[], search: string): any[] {
    if (!items) return [];
    if (!search || search.trim() === '') return items;

    search = search.toLowerCase();

    return items.filter(item => {
      // Convert object to string for universal matching
      return JSON.stringify(item).toLowerCase().includes(search);
    });
  }

}
