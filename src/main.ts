import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';

import { addIcons } from 'ionicons';
import {
  homeOutline,
  bookOutline,
  timeOutline,
  logInOutline
} from 'ionicons/icons';

addIcons({
  'home-outline': homeOutline,
  'book-outline': bookOutline,
  'time-outline': timeOutline,
  'log-in-outline': logInOutline
});

if (environment.production) {
  enableProdMode();
}

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.log(err));
