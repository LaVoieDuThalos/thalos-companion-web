import './SurveysPage.scss';
import { useState } from 'react';
import { Button } from 'react-bootstrap';
import CustomCard from '../../components/common/CustomCard/CustomCard.tsx';
import type { Survey } from '../../model/Survey.ts';
import SurveyFormModal from '../../components/modals/SurveyFormModal/SurveyFormModal.tsx';

export default function SurveysPage() {
  const [surveys] = useState<Survey[]>([
    {
      id: 'DEMO1',
      title: 'Sondage 1',
      answers: [],
      creationDate: new Date().toISOString(),
      creator: {
        id: 'me',
        name: 'Christophe',
      },
    },
    {
      id: 'DEMO2',
      title: 'Sondage 2',
      answers: [],
      creationDate: new Date().toISOString(),
      creator: {
        id: 'me',
        name: 'Christophe',
      },
    },
  ]);

  const [surveyFormModalVisible, setSurveyFormModalVisible] = useState(false);

  return (
    <div className="surveys">
      <h3>Sondages</h3>

      {surveyFormModalVisible && (
        <SurveyFormModal
          show={surveyFormModalVisible}
          onHide={() => setSurveyFormModalVisible(false)}
          onCancel={() => setSurveyFormModalVisible(false)}
        />
      )}

      <Button onClick={() => setSurveyFormModalVisible(true)}>
        Créer un nouveau sondage
      </Button>
      <div className="surveysList">
        {surveys.map((survey) => (
          <CustomCard key={survey.id}>SURVEY {survey.id}</CustomCard>
        ))}
      </div>
    </div>
  );
}
