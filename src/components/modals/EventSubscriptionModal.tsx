import ModalPage, { type ModalAction } from '../common/ModalPage/ModalPage.tsx';
import type { AgendaEvent } from '../../model/AgendaEvent.ts';
import { Alert, Form, type ModalProps } from 'react-bootstrap';
import { useEffect, useState } from 'react';
import type { Survey } from '../../model/Survey.ts';
import { surveyService } from '../../services/SurveyService.ts';
import Icon from '../common/Icon.tsx';

export type SurveyAnswer = {
  surveyId: string;
  surveyTitle: string;
  answers: string[];
};

type FormResult = {
  name: string;
  withTable40k?: boolean;
  surveysAnswers?: SurveyAnswer[];
};

type Props = ModalProps & {
  event: AgendaEvent;
  name?: string;
  withTable40k?: boolean;
  currentUserSubscribed?: boolean;
  onSuccess?: (r: FormResult) => void;
  onCancel?: () => void;
};

export default function EventSubscriptionModal({
  name,
  withTable40k,
  event,
  currentUserSubscribed,
  onCancel,
  onSuccess,
  ...props
}: Props) {
  const [subscriptionName, setSubscriptionName] = useState<string>(name || '');
  const [subscriptionWithTable40k, setSubscriptionWithTable40k] =
    useState<boolean>(!!withTable40k);

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);

  useEffect(() => {
    if (event.linkedSurveyId) {
      surveyService
        .findSurveyById(event.linkedSurveyId)
        .then((survey) => setSurvey(survey));
    }
  }, []);

  const ACTIONS: ModalAction[] = [
    {
      name: 'cancel',
      label: 'Annuler',
      disabled: false,
      variant: 'secondary',
      onClick: () => {
        if (onCancel !== undefined) {
          onCancel();
        }
      },
    },
    {
      name: 'save',
      label: 'Enregistrer',
      disabled: false,
      onClick: () => {
        if (onSuccess) {
          onSuccess({
            name: subscriptionName,
            withTable40k: subscriptionWithTable40k,
            surveysAnswers: survey
              ? [
                  {
                    surveyId: survey.id,
                    surveyTitle: survey.title,
                    answers: [...answers],
                  },
                ]
              : [],
          });
        }
      },
    },
  ];

  return (
    <ModalPage
      {...props}
      onHide={onCancel}
      options={{
        title: "Inscription à l'évènement " + event.title,
        actions: ACTIONS,
      }}
    >
      <Form.Group className="mb-3" controlId="eventForm.NameInput">
        <Alert variant="light">
          Nom qui doit être affiché sur l'inscription.{' '}
          <i>Exemple pour une rencontre figurines : Nom1 VS Nom2</i>
        </Alert>
        {currentUserSubscribed && (
          <Alert variant="warning">
            Attention : Vous vous êtes déjà inscrit sur cet évènement !
          </Alert>
        )}
        <Form.Label>Nom ou pseudo :</Form.Label>
        <Form.Control
          type="title"
          placeholder=""
          className="title"
          autoFocus
          value={subscriptionName}
          onChange={(e) => setSubscriptionName(e.target.value)}
        />
      </Form.Group>

      {event.activity?.figurines && (
        <Form.Group className="mb-3" controlId="formBasicCheckbox">
          <Form.Check
            type="checkbox"
            checked={subscriptionWithTable40k}
            label="J'ai besoin d'emprunter une table de l'association"
            onChange={(e) => setSubscriptionWithTable40k(e.target.checked)}
          />
        </Form.Group>
      )}

      {survey && (
        <Form.Group className="mb-3" controlId="survey">
          <Form.Label
            style={{ display: 'flex', flexDirection: 'row', gap: '3px' }}
          >
            <Icon icon="forum" iconSize={20} />
            <span>{survey.title}</span>
          </Form.Label>

          {survey.answers.map((answer) => (
            <Form.Check
              id={`answer-${answer.id}`}
              name={`answer-${answer.id}`}
              className=""
              key={answer.id}
              type="checkbox"
              checked={answers.includes(answer.id)}
              label={answer.label}
              onChange={(e) => {
                if (e.target.checked) {
                  setAnswers((prev) => [...prev, answer.id]);
                } else {
                  const index = answers.indexOf(answer.id);
                  if (index >= 0) {
                    answers.splice(index, 1);
                    setAnswers(() => [...answers]);
                  }
                }
              }}
            />
          ))}
        </Form.Group>
      )}
    </ModalPage>
  );
}
