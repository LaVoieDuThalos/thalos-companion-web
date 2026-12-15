import type { Survey } from '../../../../model/Survey.ts';
import type { EventSubscription } from '../../../../model/AgendaEvent.ts';
import { Badge, ListGroup } from 'react-bootstrap';
import './SurveyResult.scss';
import Icon from '../../../common/Icon.tsx';
import { useEffect, useState } from 'react';

type Props = {
  survey: Survey;
  subscriptions?: EventSubscription[];
};

function hasAnswer(
  surveyId: string,
  sub: EventSubscription,
  answerId: string
): boolean {
  if (!sub.surveysAnswers || sub.surveysAnswers.length === 0) {
    return false;
  }
  console.log(sub.surveysAnswers);
  return (
    sub.surveysAnswers.find(
      (s) => s.surveyId === surveyId && s.answers.includes(answerId)
    ) !== undefined
  );
}

type SurveyResult = {
  answer: {
    id: string;
    label: string;
  };
  answerers: EventSubscription[];
};

export default function SurveyResults({ survey, subscriptions }: Props) {
  const [results, setResults] = useState<SurveyResult[]>([]);

  useEffect(() => {
    const surveyResults: SurveyResult[] = [];
    survey.answers.forEach((ans) => {
      const answerers = subscriptions?.filter((s) =>
        hasAnswer(survey.id, s, ans.id)
      );

      const res: SurveyResult = {
        answer: {
          id: ans.id,
          label: ans.label,
        },
        answerers: answerers || [],
      };

      surveyResults.push(res);
    });

    // sort results
    setResults(
      surveyResults.sort((a, b) => b.answerers.length - a.answerers.length)
    );
  }, [subscriptions]);

  return (
    <>
      <div className="survey-title">
        <Icon icon={'forum'} iconSize={30} />
        <span>{survey.title}</span>
      </div>
      <ListGroup as="ol" numbered>
        {results.map((result) => {
          const ans = result.answer;
          const answerSubs = result.answerers;
          return (
            <ListGroup.Item
              key={ans.id}
              as="li"
              className="d-flex align-items-start"
            >
              <div className="ms-2 me-auto d-flex flex-column align-items-start gap-2">
                <div className="fw-bold">{ans.label}</div>
                {answerSubs?.length === 0 && <p>Aucune réponse</p>}
                <div
                  style={{ display: 'flex', flexDirection: 'row', gap: '3px' }}
                >
                  {(answerSubs || []).map((s) => (
                    <div
                      className="survey-answer"
                      key={s.id}
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        gap: '3px',
                      }}
                    >
                      <Icon icon="person" iconSize={20} />
                      <span>{s.name}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Badge bg="primary" pill>
                {answerSubs?.length || 0}
              </Badge>
            </ListGroup.Item>
          );
        })}
      </ListGroup>
    </>
  );
}
