import CustomCard from '../../../../components/common/CustomCard/CustomCard.tsx';
import type { Survey } from '../../../../model/Survey.ts';
import Icon from '../../../../components/common/Icon.tsx';
import './SurveyCard.scss';
import IconButton from '../../../../components/common/IconButton/IconButton.tsx';
import { CommonStyles } from '../../../../utils/CommonStyles.ts';
import { useEffect, useState } from 'react';
import type { AgendaEvent } from '../../../../model/AgendaEvent.ts';
import { agendaService } from '../../../../services/AgendaService.ts';
import { Alert } from 'react-bootstrap';
import EventRow from '../../../../components/EventRow/EventRow.tsx';

type Props = {
  survey: Survey;
  onEdit: (survey: Survey) => void;
  onDelete: (survey: Survey) => void;
};

export default function SurveyCard({ survey, onEdit, onDelete }: Props) {
  const [events, setEvents] = useState<AgendaEvent[]>([]);

  useEffect(() => {
    agendaService.findAllEventsWithSurvey(survey.id).then((events) => {
      setEvents(events);
    });
  }, []);

  return (
    <CustomCard key={survey.id}>
      <div className="survey-card">
        <Icon icon="forum" iconSize={30} />
        <span className="survey-title" onClick={() => onEdit(survey)}>
          {survey.title}
        </span>
        <div style={{ ...CommonStyles.FLEX_ROW, gap: '2px' }}>
          <IconButton
            icon="edit"
            variant="secondary"
            onClick={() => {
              onEdit(survey);
            }}
          />
          <IconButton icon="delete" onClick={() => onDelete(survey)} />
        </div>
      </div>
      <div>
        {events.length === 0 && (
          <Alert variant="warning">
            Aucun évènement associé à ce sondage !
          </Alert>
        )}
        {events.length > 0 && <p>Lié aux évènements : </p>}
        {events.map((e) => (
          <EventRow event={e} withDay={true} />
        ))}
      </div>
    </CustomCard>
  );
}
