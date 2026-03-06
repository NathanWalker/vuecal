<template>
  <Page>
    <ActionBar>
      <Label text="NCalendar Triage (#46)" />
    </ActionBar>

    <GridLayout rows="auto,400,*,200">
      <StackLayout row="0" class="meta">
        <Label
          textWrap
          class="subtitle"
          text="range selection + firstDayOfWeek=2 + horizontal paged + delayed scrollToDate()."
        />
        <Label :text="statusText" class="status" textWrap />
      </StackLayout>

      <NCalendar
        row="1"
        class="ncalendar"
        selectionMode="range"
        displayMode="month"
        orientation="horizontal"
        :scrollPaged="true"
        :firstDayOfWeek="2"
        :selectedDates="selectedDates"
        :events="calendarEvents"
        todayTextColor="#FFFFFF"
        todayBackgroundColor="#2864d8"
        selectedDayTextColor="#FFFFFF"
        selectedDayBackgroundColor="#ff6a33"
        selectedRangeColor="#ff6a3355"
        monthHeaderTextColor="#22314a"
        dayOfWeekTextColor="#37516f"
        @loaded="onCalendarLoaded"
        @daySelect="onDaySelect"
        @dayDeselect="onDayDeselect"
        @monthChanged="onMonthChanged"
        @scrollEnd="onScrollEnd"
        height="400"
      />

      <ScrollView row="3" class="panel">
        <StackLayout>
          <WrapLayout>
            <Button text="Scroll Today" @tap="scrollToToday" class="btn" />
            <Button text="Scroll Mar 16, 2026" @tap="scrollToIssueDate" class="btn" />
            <Button text="Apply selectedDates" @tap="applySelectedDates" class="btn" />
            <Button text="Select Range API" @tap="selectRangeViaApi" class="btn" />
            <Button text="Clear Selection" @tap="clearSelection" class="btn" />
          </WrapLayout>

          <Label class="log-title" text="Live Log" />
          <Label :text="logOutput" textWrap="true" class="log" />
        </StackLayout>
      </ScrollView>
    </GridLayout>
  </Page>
</template>

<script setup lang="ts">
import { computed, ref } from 'nativescript-vue'
import type { EventData } from '@nativescript/core'
import type { CalendarDayEventData, CalendarEvent, CalendarMonthEventData, CalendarScrollEventData, NCalendar } from '@nstudio/nativescript-calendar'

type CalendarWithSelection = NCalendar & { selectedDates: Date[] }

const calendarRef = ref<NCalendar | null>(null)
const selectedDates = ref<Date[]>([new Date('2026-03-16T00:00:00')])
const calendarEvents = ref<CalendarEvent[]>([
  { date: new Date(2026, 2, 3), color: '#E91E63', data: { title: 'Standup' } },
  { date: new Date(2026, 2, 3), color: '#2196F3', data: { title: 'Design Review' } },
  { date: new Date(2026, 2, 7), color: '#4CAF50', data: { title: 'Lunch' } },
])
const firstDayOfWeek = ref(2)
const delayedScrollDone = ref(false)
const logs = ref<string[]>([])

const statusText = computed((): string => {
  const loaded = calendarRef.value ? 'loaded' : 'not loaded'
  const delayed = delayedScrollDone.value ? 'done' : 'pending'
  return `Calendar ${loaded} | firstDayOfWeek=${firstDayOfWeek.value} | delayed scrollToDate=${delayed}`
})

const logOutput = computed((): string => logs.value.join('\n'))

function toDisplayDate(value: Date): string {
  return value.toISOString().slice(0, 10)
}

function pushLog(message: string): void {
  const now = new Date().toISOString().slice(11, 19)
  logs.value = [`[${now}] ${message}`, ...logs.value].slice(0, 12)
}

function onCalendarLoaded(args: EventData): void {
  calendarRef.value = args.object as NCalendar
  pushLog('loaded: calendar ref captured')
  applySelectedDates()

  setTimeout(() => {
    if (!calendarRef.value) {
      return
    }
    calendarRef.value.scrollToDate(new Date(), false)
    delayedScrollDone.value = true
    pushLog('delayed scrollToDate(today, false) fired after 2s')
  }, 2000)
}

function onDaySelect(args: CalendarDayEventData): void {
  const selected = args.data.day.date
  pushLog(`daySelect: ${toDisplayDate(selected)}`)
}

function onDayDeselect(args: CalendarDayEventData): void {
  const deselected = args.data.day.date
  pushLog(`dayDeselect: ${toDisplayDate(deselected)}`)
}

function onMonthChanged(args: CalendarMonthEventData): void {
  const month = args.data.month
  pushLog(`monthChanged: ${month.year}-${String(month.month).padStart(2, '0')}`)
}

function onScrollEnd(args: CalendarScrollEventData): void {
  const month = args.data.month
  pushLog(`scrollEnd: ${month.year}-${String(month.month).padStart(2, '0')} (dragging=${args.data.isUserDragging})`)
}

function scrollToToday(): void {
  if (!calendarRef.value) {
    pushLog('scrollToToday skipped: calendar not loaded')
    return
  }
  calendarRef.value.scrollToDate(new Date(), true)
  pushLog('action: scrollToDate(today, true)')
}

function scrollToIssueDate(): void {
  if (!calendarRef.value) {
    pushLog('scrollToIssueDate skipped: calendar not loaded')
    return
  }
  const issueDate = new Date('2026-03-16T00:00:00')
  calendarRef.value.scrollToDate(issueDate, true)
  pushLog(`action: scrollToDate(${toDisplayDate(issueDate)}, false)`)
}

function applySelectedDates(): void {
  if (!calendarRef.value) {
    pushLog('applySelectedDates skipped: calendar not loaded')
    return
  }

  const normalized = selectedDates.value.map((d) => new Date(d))
  ;(calendarRef.value as CalendarWithSelection).selectedDates = normalized
  calendarRef.value.refresh()
  pushLog(`action: selectedDates applied -> ${normalized.map((d) => toDisplayDate(d)).join(', ')}`)
}

function selectRangeViaApi(): void {
  if (!calendarRef.value) {
    pushLog('selectRangeViaApi skipped: calendar not loaded')
    return
  }

  const start = new Date('2026-03-10T00:00:00')
  const end = new Date('2026-03-16T00:00:00')
  calendarRef.value.selectDateRange(start, end)
  pushLog(`action: selectDateRange(${toDisplayDate(start)} -> ${toDisplayDate(end)})`)
}

function clearSelection(): void {
  if (!calendarRef.value) {
    pushLog('clearSelection skipped: calendar not loaded')
    return
  }
  calendarRef.value.clearSelection()
  pushLog('action: clearSelection()')
}
</script>

<style scoped>
.meta {
  padding: 12;
  background-color: #f4f8ff;
}

.title {
  font-size: 18;
  font-weight: 700;
  color: #0f1f33;
}

.subtitle {
  margin-top: 2;
  font-size: 13;
  color: #3b5473;
}

.status {
  margin-top: 6;
  font-size: 12;
  color: #526f92;
}

.ncalendar {
  margin: 10 12;
  min-height: 330;
  background-color: #ffffff;
}

.panel {
  background-color: #eef3fa;
  padding: 8 10 10 10;
  max-height: 240;
}

.btn {
  margin: 3;
  padding: 8 10;
  background-color: #2d6cdf;
  color: #ffffff;
  border-radius: 8;
}

.log-title {
  margin-top: 8;
  font-size: 14;
  font-weight: 700;
  color: #203956;
}

.log {
  margin-top: 4;
  font-family: Menlo, Monaco, monospace;
  font-size: 11;
  color: #1d3550;
}
</style>
