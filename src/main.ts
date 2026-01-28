import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideRouter } from '@angular/router';
import { routes } from './app/app.routes';
import { provideIonicAngular } from '@ionic/angular/standalone';

import { importProvidersFrom } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';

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

bootstrapApplication(AppComponent, {
  providers: [
    provideIonicAngular({
      mode: 'md'
    }),
    provideRouter(routes),
    importProvidersFrom(FormsModule),
    provideHttpClient()
  ]
});
