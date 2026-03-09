import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class MenuService {
  private http = inject(HttpClient);
  public menuState = signal<any>(null);

  constructor() {
    this.loadMenu();
  }
  loadMenu() {
    this.http.get('./data/menu-data.json').subscribe((data) => {
      this.menuState.set(data);
    });
  }
}
