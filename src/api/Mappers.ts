/* eslint-disable @typescript-eslint/no-explicit-any */
import { ACTIVITIES } from '../constants/Activities';
import { ROOMS } from '../constants/Rooms';
import type { AgendaEvent } from '../model/AgendaEvent';
import type { RoomKey } from '../model/RoomKey';
import type { User } from '../model/User';
import { fromActivityId, fromGameDayId, fromRoomId } from '../utils/Utils';
import type { Survey } from '../model/Survey.ts';

export const mapDtoToAgendaEvent = (
  id: string,
  json: any,
  rooms = ROOMS,
  activities = ACTIVITIES
): AgendaEvent => {
  return {
    ...json,
    id,
    day: fromGameDayId(json['dayId']),
    room: fromRoomId(json['roomId'], rooms),
    activity: fromActivityId(json['activityId'], activities),
  };
};

export const mapAgendaEventToDto = (
  json: Partial<AgendaEvent>
): Partial<AgendaEvent> => {
  return {
    dayId: json.dayId,
    activityId: json.activityId,
    roomId: json.roomId,
    otherRoomName: json.otherRoomName,
    otherRoomAddress: json.otherRoomAddress,
    otherRoomMapUrl: json.otherRoomMapUrl,
    creator: json.creator,
    lastModification: json.lastModification,
    description: json.description,
    durationInMinutes: json.durationInMinutes,
    gameMaster: json.gameMaster,
    start: json.start,
    title: json.title,
    tables: json.tables,
    startTime: json.startTime,
    endTime: json.endTime,
    discordChannel: json.discordChannel,
    linkedSurveyId: json.linkedSurveyId,
    img: json.img,
    privacy: json.privacy,
    withSubscriptions: json.withSubscriptions,
    maxSubscriptions: json.maxSubscriptions,
    subscriptionMode: json.subscriptionMode,
  };
};

export const mapDtoToUser = (id: string, json: any): User => {
  return {
    ...json,
    id,
  } as User;
};

export const mapDtoToRoomKey = (id: string, json: any): RoomKey => {
  return {
    ...json,
    id,
  } as RoomKey;
};

export const mapDtoToSurvey = (id: string, json: any): Survey => {
  return {
    ...json,
    id,
  } as Survey;
};
