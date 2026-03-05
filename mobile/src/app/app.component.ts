import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { IonApp, IonRouterOutlet, IonToast } from '@ionic/angular/standalone';
import { NetworkService } from './core/services/network.service';
import { SyncService } from './sync/services/sync.service';
import { SQLiteService } from './database/sqlite/sqlite.service';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <ion-app>
      <ion-toast
        [isOpen]="!isOnline()"
        message="Trabajando sin conexión"
        color="warning"
        position="top"
        duration="0"
        [buttons]="[{ text: 'OK' }]"
      ></ion-toast>
      <ion-router-outlet></ion-router-outlet>
    </ion-app>
  `,
  imports: [IonApp, IonRouterOutlet, IonToast],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  private readonly network = inject(NetworkService);
  private readonly sync = inject(SyncService);
  private readonly sqlite = inject(SQLiteService);

  isOnline = this.network.online;

  constructor() {
    this.network.startMonitoring();
    // Ensure DB is ready early (web needs jeep-sqlite ready)
    this.sqlite.init().catch(err => console.error('SQLite init error', err));
    this.sync.bootstrap();
  }
}
