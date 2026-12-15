import './SurveysPage.scss';
import { useContext, useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import type { Survey } from '../../model/Survey.ts';
import SurveyFormModal from '../../components/modals/SurveyFormModal/SurveyFormModal.tsx';
import { surveyService } from '../../services/SurveyService.ts';
import { AlertActions, AlertContext } from '../../contexts/AlertsContext.tsx';
import SurveyCard from './components/SurveyCard/SurveyCard.tsx';

export default function SurveysPage() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [refresh, setRefresh] = useState('');

  const [surveyFormModalVisible, setSurveyFormModalVisible] = useState(false);
  const [surveyToEdit, setSurveyToEdit] = useState<Survey | undefined>(
    undefined
  );
  const Alerts = useContext(AlertContext);

  const confirmDeleteSurvey = (survey: Survey) => {
    Alerts.dialog(
      'Supprimer le sondage',
      `Supprimer le sondage ${survey.title} ?`,
      [
        AlertActions.CANCEL(),
        AlertActions.OK(
          () =>
            surveyService
              .deleteSurvey(survey.id)
              .then(() => setRefresh(new Date().toISOString())),
          'Supprimer'
        ),
      ]
    );
  };

  useEffect(() => {
    surveyService.findAllSurveys().then((surveys) => setSurveys(surveys));
  }, [refresh]);

  return (
    <div className="surveys">
      <h3>Sondages</h3>

      {surveyFormModalVisible && (
        <SurveyFormModal
          survey={surveyToEdit}
          show={surveyFormModalVisible}
          onHide={() => setSurveyFormModalVisible(false)}
          onCancel={() => setSurveyFormModalVisible(false)}
          onSave={() => {
            setSurveyFormModalVisible(false);
            setRefresh(new Date().toISOString());
          }}
        />
      )}

      <Button
        onClick={() => {
          setSurveyToEdit(undefined);
          setSurveyFormModalVisible(true);
        }}
      >
        Créer un nouveau sondage
      </Button>
      <hr />
      <div className="surveysList">
        {surveys.map((survey) => (
          <SurveyCard
            survey={survey}
            onEdit={(survey) => {
              setSurveyToEdit(survey);
              setSurveyFormModalVisible(true);
            }}
            onDelete={() => confirmDeleteSurvey(survey)}
          />
        ))}
      </div>
    </div>
  );
}
