import { API, type ApiService } from '../api/Api';
import { HYPHEN_EMPTY_OPTION } from '../components/modals/EventFormModal';
import type { AgendaEvent } from '../model/AgendaEvent';
import {
  fromGameDayId,
  getEndTime,
  getStartTime,
  isGameDayDraft,
  printDate,
} from '../utils/Utils';
import { subscriptionService } from './SubscriptionService';

export class AgendaService {
  private api: ApiService;

  constructor(api: ApiService) {
    this.api = api;
  }

  sortEvents(events: AgendaEvent[]): AgendaEvent[] {
    return events.sort((a, b) => a.startTime! - b.startTime!);
  }

  findEventById(eventId: string): Promise<AgendaEvent | null> {
    return this.api.findEventById(eventId);
  }

  async findEventsOfDay(
    dayId: string,
    excludeEventIds: string[] = []
  ): Promise<AgendaEvent[]> {
    const events = await this.api.findEventsByDayId(dayId);
    const events_1 = events.filter((e) => excludeEventIds.indexOf(e.id) < 0);
    return this.sortEvents(events_1);
  }

  async findEventsOfMonth(year: number, month: number): Promise<AgendaEvent[]> {
    const events = await this.api.findAllEventsOfMonth(year, month);
    return this.sortEvents(events);
  }

  findEventsOfDayAndRoom(
    dayId: string,
    roomId: string
  ): Promise<AgendaEvent[]> {
    return this.api.findEventsByDayIdAndRoomId(dayId, roomId);
  }

  async findAllEvents(
    from: Date | undefined = undefined
  ): Promise<AgendaEvent[]> {
    let events: AgendaEvent[];
    if (from === undefined) {
      events = await this.api.findAllEvents(printDate(new Date()));
    } else {
      events = await this.api.findAllEvents(printDate(from));
    }
    return this.sortEvents(events);
  }

  async findAllEventsWithSurvey(
    surveyId: string | undefined
  ): Promise<AgendaEvent[]> {
    return this.api.findAllEventsWithSurvey(surveyId);
  }

  saveEvent(event: Partial<AgendaEvent>): Promise<AgendaEvent> {
    const day = fromGameDayId(event.dayId);
    if (day === null || !event?.durationInMinutes) {
      throw new Error('Unable to save event : ' + event);
    }

    const isDraft = isGameDayDraft(day);

    const enriched = {
      ...event,
      startTime: isDraft ? 0 : getStartTime(day!, event.start!),
      endTime: isDraft
        ? 0
        : getEndTime(day!, event.start!, event.durationInMinutes),
    } as Partial<AgendaEvent>;

    if (event.id) {
      return this.api.updateEvent(enriched);
    } else {
      return this.api.saveEvent(enriched);
    }
  }

  async deleteEvent(eventId: string): Promise<void> {
    await this.api.deleteEvent(eventId);
    return await subscriptionService.unsubscribeAll(eventId);
  }

  duplicateEvent(event: AgendaEvent | undefined): AgendaEvent | undefined {
    if (event === undefined) {
      return undefined;
    }
    return {
      ...event,
      dayId: HYPHEN_EMPTY_OPTION,
      start: HYPHEN_EMPTY_OPTION,
      roomId: undefined,
      tables: undefined,
      id: '',
    };
  }
}

export const agendaService = new AgendaService(API);
