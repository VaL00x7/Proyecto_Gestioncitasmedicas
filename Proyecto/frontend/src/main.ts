import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// El usuario solicitó que todo el sistema se reinicie a estado 0
// cada vez que se recargue la página, eliminando la persistencia.
localStorage.clear();

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
