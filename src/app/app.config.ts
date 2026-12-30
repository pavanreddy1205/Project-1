import { ApplicationConfig, importProvidersFrom, LOCALE_ID, DEFAULT_CURRENCY_CODE } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor } from './interceptors/auth.interceptor';
import {
  LucideAngularModule,
  ShoppingCart,
  User,
  LogIn,
  LogOut,
  Home,
  Package,
  Search,
  Trash2,
  Plus,
  Minus,
  Star,
  ArrowRight,
  ShieldCheck,
  Truck,
  Clock,
  Heart,
  Mail,
  Lock,
  CheckCircle
} from 'lucide-angular';
import { registerLocaleData } from '@angular/common';
import localeIn from '@angular/common/locales/en-IN';

registerLocaleData(localeIn);

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withInterceptors([authInterceptor])),
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled'
      })
    ),
    { provide: LOCALE_ID, useValue: 'en-IN' },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'INR' },
    importProvidersFrom(
      LucideAngularModule.pick({
        ShoppingCart,
        User,
        LogIn,
        LogOut,
        Home,
        Package,
        Search,
        Trash2,
        Plus,
        Minus,
        Star,
        ArrowRight,
        ShieldCheck,
        Truck,
        Clock,
        Heart,
        Mail,
        Lock,
        CheckCircle
      })
    )
  ]
};
