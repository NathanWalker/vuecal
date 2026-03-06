import { createApp, registerElement } from 'nativescript-vue'
import { NCalendar } from '@nstudio/nativescript-calendar'

import Home from './components/Home.vue'

registerElement('NCalendar', () => NCalendar)

createApp(Home).start()
