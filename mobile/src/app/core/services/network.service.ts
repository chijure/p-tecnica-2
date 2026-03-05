import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { Network } from '@capacitor/network';
import { Capacitor } from '@capacitor/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

@Injectable({ providedIn: 'root' })
export class NetworkService implements OnDestroy {
  private onlineSubject = new BehaviorSubject<boolean>(navigator.onLine);
  private listener?: { remove: () => void } | null = null;
  // Signal that stays in sync with the BehaviorSubject
  readonly online = toSignal(this.onlineSubject.asObservable(), {
    initialValue: navigator.onLine
  });

  constructor(private zone: NgZone) {}

  get onlineChanges(): Observable<boolean> {
    return this.onlineSubject.asObservable();
  }

  isOnline(): boolean {
    return this.onlineSubject.value;
  }

  async startMonitoring(): Promise<void> {
    try {
      const status = await Network.getStatus();
      this.zone.run(() => this.onlineSubject.next(status.connected));
    } catch (err) {
      // Fallback para web/entornos sin plugin: usar navigator.onLine
      this.zone.run(() => this.onlineSubject.next(navigator.onLine));
    }

    // Evita múltiples listeners si se llama más de una vez
    if (this.listener) {
      await this.listener.remove();
    }

    this.listener = await Network.addListener('networkStatusChange', state => {
      this.zone.run(() => this.onlineSubject.next(state.connected));
    });
  }

  ngOnDestroy(): void {
    this.listener?.remove();
    this.listener = null;
  }
}
