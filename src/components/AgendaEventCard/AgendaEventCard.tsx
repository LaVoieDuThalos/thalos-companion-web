import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Colors } from '../../constants/Colors';
import { durationToString } from '../../constants/Durations';
import { AUTRE_SALLE, TOUTE_LA_SALLE } from '../../constants/Rooms';
import { AlertActions, AlertContext } from '../../contexts/AlertsContext';
import type { AgendaEvent, EventSubscription } from '../../model/AgendaEvent';
import { agendaService } from '../../services/AgendaService';
import { isGameDay, isGameDayDraft, printGameDay } from '../../utils/Utils';
import CustomCard from '../common/CustomCard/CustomCard';
import IconButton from '../common/IconButton/IconButton';
import Label from '../common/Label';
import Row from '../common/Row';
import Tag from '../common/Tag/Tag';
import View from '../common/View';

import { Alert, Image } from 'react-bootstrap';
import { Globals } from '../../constants/Globals';
import { findRoleById, ROLE_BUREAU } from '../../constants/Roles.ts';
import { useUser } from '../../hooks/useUser.ts';
import RichEditor from '../common/RichEditor/RichEditor';
import type { StyleSheet } from '../common/Types';
import './AgendaEventCard.scss';
import EventSubscriptions from './components/EventSubscriptions/EventSubscriptions.tsx';
import { subscriptionService } from '../../services/SubscriptionService.ts';
import AvailableSeats from './components/AvailableSeats/AvailableSeats.tsx';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard.ts';
import Icon from '../common/Icon.tsx';
import { EVENEMENT, EVENEMENT_CASTAGORA } from '../../constants/Activities.ts';

import CalendarFormatSelectModal from '../modals/CalendarFormatSelectModal/CalendarFormatSelectModal.tsx';
import SurveyResults from './components/SurveyResults/SurveyResult.tsx';
import { surveyService } from '../../services/SurveyService.ts';
import type { Survey } from '../../model/Survey.ts';

export type Options = {
  hideDate?: boolean;
};

type Props = {
  event: AgendaEvent;
  complete?: boolean;
  showButtons?: boolean;
  options?: Options;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  even?: boolean;
};

export default function AgendaEventCard({
  event,
  complete,
  showButtons,
  options,
  even,
  onEdit,
  onDelete,
  onDuplicate,
}: Props) {
  const navigate = useNavigate();
  const { user, hasRole } = useUser();

  const duration = event.durationInMinutes
    ? durationToString(event.durationInMinutes)
    : null;

  const Alerts = useContext(AlertContext);

  const canEdit = () => {
    // Creator or Référent or Bureau
    const role = findRoleById('referent.' + event.activity?.id);
    const hasRoleReferent = role !== undefined && hasRole(role);
    return (
      (!!user && event.creator?.id === user.id) ||
      hasRole(ROLE_BUREAU) ||
      hasRoleReferent
    );
  };

  const confirmDeleteEvent = () => {
    Alerts.dialog(
      'Supprimer un évènement',
      `Supprimer l'évènement ${event.title} ?`,
      [
        AlertActions.CANCEL(),
        AlertActions.OK(
          () =>
            agendaService.deleteEvent(event.id!).then(() => {
              if (onDelete) {
                onDelete();
              }
            }),
          'Supprimer'
        ),
      ]
    );
  };

  const [refresh, setRefresh] = useState('');
  const [subscriptions, setSubscriptions] = useState<EventSubscription[]>([]);
  const [eventSurvey, setEventSurvey] = useState<Survey | null>(null);

  useEffect(() => {
    if (event.withSubscriptions) {
      subscriptionService
        .findAllSubscriptionsOfEvent(event)
        .then((subs) => setSubscriptions(subs));
    }
    if (event.linkedSurveyId) {
      surveyService
        .findSurveyById(event.linkedSurveyId)
        .then((survey) => setEventSurvey(survey));
    }
  }, [refresh]);

  const [showCalendarModal, setShowCalendarModal] = useState(false);

  const roomName =
    event.room !== undefined && event.roomId !== AUTRE_SALLE.id
      ? event.room?.name
      : event.otherRoomName +
        (event.otherRoomAddress ? ' - ' + event.otherRoomAddress : '');

  const { copyToClipboard } = useCopyToClipboard();

  async function copyLink() {
    await copyToClipboard(window.location.href);
    return false;
  }

  function duplicateEvent() {
    if (onDuplicate) {
      onDuplicate();
    }
  }

  return (
    <CustomCard
      className={`agenda-event-card ${event.activityId === EVENEMENT.id ? 'important-event' : event.activityId === EVENEMENT_CASTAGORA.id ? 'evenement-castagora' : ''}`}
      even={even}
      onClick={() => {
        if (!complete) {
          navigate(`/events/${event.id}`);
        }
      }}
      clickable={!complete}
      style={{ borderLeftColor: event.activity?.style.backgroundColor }}
    >
      {event.activity ? (
        <Row style={{ justifyContent: 'space-between' }}>
          {event.activityId !== EVENEMENT.id && (
            <Tag
              color={event.activity.style.backgroundColor}
              textColor={event.activity.style.color}
            >
              <span style={styles.activityName}>{event.activity.name}</span>
            </Tag>
          )}

          {event.activityId === EVENEMENT.id && (
            <Tag color={EVENEMENT.style.backgroundColor} textColor="white">
              {event.privacy === undefined && (
                <span style={styles.activityName}>Evènement</span>
              )}
              {event.privacy === 'internal' && (
                <span style={styles.activityName}>Evènement interne</span>
              )}
              {event.privacy === 'internal-expanded' && (
                <span style={styles.activityName}>
                  Evènement ouvert aux proches
                </span>
              )}
              {event.privacy === 'public' && (
                <span style={styles.activityName}>
                  Evènement ouvert au public
                </span>
              )}
            </Tag>
          )}

          {complete && (
            <div style={{ display: 'flex', gap: 5 }}>
              <CalendarFormatSelectModal
                event={event}
                show={showCalendarModal}
                onHide={() => setShowCalendarModal(false)}
              />
              <IconButton
                icon={'event'}
                onClick={() => setShowCalendarModal(true)}
                iconSize={20}
                title={'Ajouter au calendrier'}
                color={'info'}
                variant={'light'}
              />
              <IconButton
                icon={'content_copy'}
                onClick={() => duplicateEvent()}
                iconSize={20}
                title={"Copier l'évènement"}
                color={'info'}
                variant={'light'}
              />
              <IconButton
                icon={'link'}
                onClick={() => copyLink()}
                iconSize={20}
                title={'Copier le lien'}
                color={'info'}
                variant={'light'}
              />
            </div>
          )}
        </Row>
      ) : null}

      {/* Date  */}
      {event.day && !options?.hideDate ? (
        <div className="card-item">
          {isGameDayDraft(event.day) && (
            <Alert variant="warning">
              <div className="error-message">
                <Icon icon="warning" iconSize={20} />
                <span>Date pas encore définie</span>
              </div>
            </Alert>
          )}
          {isGameDay(event.day) && (
            <Link
              to={'/agenda/' + event.day.id}
              className="test-date"
              style={styles.eventDateText}
            >
              {printGameDay(event.day)}
            </Link>
          )}
        </div>
      ) : null}

      {/* Nom */}
      <div className="title">
        <span>{event.title}</span>
      </div>

      {event.gameMaster && (
        <div className="game-master">
          Masterisé par <strong>{event.gameMaster}</strong>
        </div>
      )}

      {/* Heure de début-fin */}
      {event.start ? (
        <Row style={{ justifyContent: 'center' }}>
          <Label icon="schedule" color="gray" size={20}>
            {event.start === Globals.DRAFT_ID ? (
              'Pas encore définie'
            ) : (
              <>
                <span>{event.start}</span>
                {duration ? <span> ({`${duration.label}`})</span> : null}
              </>
            )}
          </Label>
        </Row>
      ) : (
        <span>?</span>
      )}

      {event.withSubscriptions ? (
        <AvailableSeats event={event} subscriptions={subscriptions} />
      ) : null}

      {/* Creator */}
      {complete ? (
        <View>
          {event.creator ? (
            <div className="creator">
              <span>Crée par</span>
              <span className="creator-name">{event.creator.name}</span>
            </div>
          ) : null}
          {event.lastModification &&
          event.creator?.id !== event.lastModification.user.id ? (
            <div className="last-modification">
              <span>Dernière modification par</span>
              <span className="last-modifier-name">
                {event.lastModification.user.name}
              </span>
            </div>
          ) : null}
        </View>
      ) : null}

      {/* Illustration / Affiche */}
      {complete && event.img ? (
        <div className="event-img">
          <Image src={event.img} fluid rounded />
        </div>
      ) : null}

      {/* Description */}
      {complete && event.description ? (
        <div className="description">
          {event.description ? (
            <RichEditor
              value={event.description}
              readOnly
              onChange={() => {}}
            />
          ) : (
            <p>Pas de description</p>
          )}
        </div>
      ) : null}

      {/* Salle */}
      {event.room ? (
        <Row style={styles.location}>
          <Label icon="location_on" color="gray" size={20}>
            {event.roomId === AUTRE_SALLE.id && event.otherRoomMapUrl !== '' ? (
              <a href={event.otherRoomMapUrl} target="_blank">
                {roomName}
              </a>
            ) : (
              <span>{roomName}</span>
            )}
          </Label>

          {event.tables !== undefined && event.tables > 0 ? (
            <Label icon="table_restaurant" color="gray" size={20}>
              <span>
                x{' '}
                {event.tables !== TOUTE_LA_SALLE
                  ? `${event.tables}`
                  : 'Toute la salle'}
              </span>
            </Label>
          ) : null}
        </Row>
      ) : null}

      {complete && event.withSubscriptions && (
        <EventSubscriptions
          event={event}
          subscriptions={subscriptions}
          onChange={() => setRefresh(new Date().toISOString())}
        />
      )}

      {complete && eventSurvey && (
        <>
          <hr />
          <SurveyResults survey={eventSurvey} subscriptions={subscriptions} />
        </>
      )}

      {showButtons ? (
        <>
          <hr />
          <div className="buttons">
            {event.discordChannel && (
              <a href={event.discordChannel} target="_blank">
                <Image
                  src={Globals.BASE_URL + '/icons/discord.png'}
                  width={50}
                  height={50}
                />
              </a>
            )}
            <IconButton
              icon="edit"
              color={Colors.white}
              variant="secondary"
              disabled={!canEdit()}
              label="MODIFIER"
              iconSize={32}
              onClick={() => (onEdit ? onEdit() : null)}
            />
            <IconButton
              icon="delete"
              variant="danger"
              color={Colors.white}
              disabled={!canEdit()}
              label="SUPPRIMER"
              iconSize={32}
              onClick={() => confirmDeleteEvent()}
            />
          </div>
        </>
      ) : null}
    </CustomCard>
  );
}

const styles: StyleSheet = {
  location: {
    justifyContent: 'flex-end',
    gap: 20,
  },
};
