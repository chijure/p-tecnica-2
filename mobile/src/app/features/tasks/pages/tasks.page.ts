import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonBadge, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonNote, IonRefresher, IonRefresherContent, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, checkmarkCircle, cloudOffline } from 'ionicons/icons';
import { AuthService } from '../../auth/services/auth.service';
import { NetworkService } from '../../../core/services/network.service';
import { LocalTask } from '../../../core/models/task.model';
import { TaskService } from '../services/task.service';
import { SyncService } from '../../../sync/services/sync.service';

addIcons({ addOutline, checkmarkCircle, cloudOffline });

@Component({
  standalone: true,
  selector: 'app-tasks',
  templateUrl: './tasks.page.html',
  styleUrls: ['./tasks.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonBadge,
    IonButtons,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonRefresher,
    IonRefresherContent,
    RouterLink
  ]
})
export class TasksPage implements OnInit {
  private taskService = inject(TaskService);
  private network = inject(NetworkService);
  private sync = inject(SyncService);
  private auth = inject(AuthService);
  private router = inject(Router);

  tasks = signal<LocalTask[]>([]);
  online = this.network.online;

  async ngOnInit() {
    await this.initialSyncAndLoad();
    this.network.onlineChanges.subscribe(async isOnline => {
      if (isOnline) {
        await this.sync.syncPending();
        await this.load();
      }
    });
  }

  async ionViewWillEnter() {
    // Re-cargar cada vez que se vuelve a la vista (Ionic mantiene páginas en stack)
    await this.initialSyncAndLoad();
  }

  private async initialSyncAndLoad() {
    if (this.online()) {
      await this.sync.syncPending();
    }
    await this.load();
  }

  async load() {
    const list = await this.taskService.list();
    this.tasks.set(list);
  }

  badgeColor(task: LocalTask) {
    switch (task.syncStatus) {
      case 'synced':
        return 'success';
      case 'pending_create':
      case 'pending_update':
        return 'warning';
      case 'pending_delete':
        return 'medium';
      default:
        return 'medium';
    }
  }

  async complete(task: LocalTask) {
    if (!task.localId) return;
    await this.taskService.complete(task.localId);
    await this.load();
  }

  async remove(task: LocalTask) {
    if (!task.localId) return;
    await this.taskService.delete(task.localId);
    await this.load();
  }

  async refresh(event: any) {
    await this.load();
    event.target.complete();
  }

  async syncNow() {
    await this.sync.syncPending();
    await this.load();
  }

  async logout() {
    await this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
