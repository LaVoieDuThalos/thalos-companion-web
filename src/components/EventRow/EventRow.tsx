import type { AgendaEvent } from '../../model/AgendaEvent.ts';
import { printGameDay } from '../../utils/Utils.ts';

type Props = {
  event: AgendaEvent;
  withDay?: boolean;
};

export default function EventRow({ event, withDay }: Props) {
  return (
    <div
      className={`event event-${event.activity?.id}`}
      key={event.id}
      style={{
        backgroundColor: event.activity?.style.backgroundColor,
        color: event.activity?.style.color,
      }}
    >
      {withDay && <span className="event-date">{printGameDay(event.day)}</span>}
      <span className="event-start">
        {event.start === 'draft' ? '' : event.start}
      </span>{' '}
      - <span className="event-room">[{event.room?.name}]</span> -{' '}
      <span className="event-activity">{event.activity?.name}</span> :{' '}
      <span className="event-title">{event.title}</span>
    </div>
  );
}
