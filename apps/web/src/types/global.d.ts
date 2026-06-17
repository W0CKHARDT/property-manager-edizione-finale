declare module 'react-big-calendar' {
  import type { ComponentType } from 'react';
  export const Calendar: ComponentType<any>;
  export function dateFnsLocalizer(args: any): any;
  export function momentLocalizer(moment: any): any;
}

declare module 'react-big-calendar/lib/css/react-big-calendar.css' {}
