import { type ModalProps } from 'react-bootstrap';
import ModalPage from '../../common/ModalPage/ModalPage.tsx';
import SurveyForm, {
  type SurveyFormData,
} from '../../forms/SurveyForm/SurveyForm.tsx';
import { useState } from 'react';
import {
  type FormState,
  isFormValid,
  type ValidationErrors,
} from '../../../utils/FormUtils.ts';
import { isEmpty } from '../../../utils/Utils.ts';
import { surveyService } from '../../../services/SurveyService.ts';
import type { Survey, SurveyAnswer } from '../../../model/Survey.ts';
import { useUser } from '../../../hooks/useUser.ts';

type Props = ModalProps & {
  survey?: Survey;
  onSave?: () => void;
  onCancel?: () => void;
};

function validateForm(formData: SurveyFormData): ValidationErrors {
  console.log('FormData', formData);
  return {
    titleIsEmpty: isEmpty(formData.name),
    noAnswer: formData.answers.filter((a) => !!a).length < 2,
  };
}

export default function SurveyFormModal({
  survey,
  onCancel,
  onSave,
  ...props
}: Props) {
  const [formData, setFormData] = useState({
    name: survey?.title ?? '',
    answers: survey?.answers.map((a) => a.label) || ['', '', ''],
  });
  const [formErrors, setFormErrors] = useState<ValidationErrors>({});
  const [formState, setFormState] = useState<FormState>({ submitted: false });
  const { user } = useUser();

  const saveForm = () => {
    setFormState({ ...formState, submitted: true });
    const validationErrors = validateForm(formData);
    setFormErrors(validationErrors);
    if (isFormValid(validationErrors)) {
      surveyService
        .saveSurvey({
          id: survey?.id ?? '',
          answers: formData.answers
            .filter((ans) => !!ans)
            .map(
              (ans, index) =>
                ({
                  id: `${index}`,
                  label: ans,
                  answerers: [],
                }) as SurveyAnswer
            ),
          creationDate: new Date().toISOString(),
          creator: { id: user.id, name: user.name },
          title: formData.name,
          mode: 'multiple-answers',
        } as Survey)
        .then((survey) => {
          console.log('Survey saved', survey);
          if (onSave) {
            onSave();
          }
        })
        .catch((err) => {
          console.error(err);
        });
    } else {
      console.error('Errors', validationErrors);
    }
  };

  return (
    <ModalPage
      {...props}
      options={{
        title: 'Nouveau sondage',
        actions: [
          {
            name: 'cancel',
            label: 'Annuler',
            disabled: false,
            variant: 'secondary',
            onClick: () => {
              if (onCancel) {
                onCancel();
              }
            },
          },
          {
            name: 'save',
            label: 'Enregistrer',
            onClick: () => {
              saveForm();
            },
          },
        ],
      }}
    >
      <SurveyForm
        formData={formData}
        errors={formErrors}
        state={formState}
        onChange={(newFormData) => setFormData(newFormData)}
      />
    </ModalPage>
  );
}
