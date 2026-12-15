import { Form } from 'react-bootstrap';
import { type CustomFormProps, hasError } from '../../../utils/FormUtils.ts';
import FormError from '../../common/FormError/FormError.tsx';
import IconButton from '../../common/IconButton/IconButton.tsx';

type Props = CustomFormProps<SurveyFormData>;

type OnAnswerChangeFn = (i: number, value: string) => void;

type AnswerInputProps = {
  id: number;
  answer: string;
  onAnswerChange: OnAnswerChangeFn;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
};

export type SurveyFormData = {
  name: string;
  answers: string[];
};

export default function SurveyForm({
  formData,
  state,
  errors,
  onChange,
}: Props) {
  const answers = formData.answers;

  const onAnswerChange = (index: number, newValue: string) => {
    formData.answers[index] = newValue;
    onChange({ ...formData }, 'answer');
  };

  return (
    <>
      <Form.Group className="mb-3" controlId="eventForm.NameInput">
        <Form.Label>Nom</Form.Label>
        <Form.Control
          type="text"
          placeholder="Nom"
          className="username"
          value={formData?.name || ''}
          onChange={(e) => {
            onChange({ ...formData, name: e.target.value }, 'username');
          }}
        />
        {state?.submitted && hasError(errors, 'titleIsEmpty') ? (
          <FormError error="Le nom est obligatoire" />
        ) : null}
      </Form.Group>

      <Form.Label>Réponses</Form.Label>

      {answers.map((ans, i) => (
        <AnswerInput
          id={i}
          answer={ans}
          onAnswerChange={onAnswerChange}
          onDelete={() => {
            formData.answers.splice(i, 1);
            onChange({ ...formData }, 'answer-' + i);
          }}
          onMoveUp={() => {
            if (i == 0) {
              return;
            }

            const prev = formData.answers[i - 1];
            formData.answers[i - 1] = ans;
            formData.answers[i] = prev;

            onChange({ ...formData }, 'answer-' + i);
          }}
          onMoveDown={() => {
            if (i === formData.answers.length - 1) {
              return;
            }
            const next = formData.answers[i + 1];
            formData.answers[i + 1] = ans;
            formData.answers[i] = next;

            onChange({ ...formData }, 'answer-' + i);
          }}
        />
      ))}

      {state?.submitted && hasError(errors, 'noAnswer') ? (
        <FormError error="Au moins 2 réponses obligatoires" />
      ) : null}

      <IconButton
        icon={'add'}
        onClick={() => {
          formData.answers.push('');
          onChange({ ...formData }, 'add-answer');
        }}
        label={'Ajouter une réponse'}
      />
    </>
  );
}

function AnswerInput({
  id,
  answer,
  onAnswerChange,
  onDelete,
  onMoveUp,
  onMoveDown,
}: AnswerInputProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
      }}
    >
      <Form.Group
        key={id}
        className="mb-3"
        controlId="eventForm.NameInput"
        style={{
          flexGrow: 1,
        }}
      >
        <Form.Control
          type="text"
          placeholder={'Réponse ...'}
          value={answer || ''}
          onChange={(e) => {
            onAnswerChange(id, e.target.value);
          }}
        />
      </Form.Group>
      <IconButton
        icon={'delete'}
        size={'sm'}
        onClick={() => {
          onDelete();
        }}
      />
      <IconButton
        icon={'arrow_drop_up'}
        variant="secondary"
        size={'sm'}
        onClick={() => onMoveUp()}
      />
      <IconButton
        icon={'arrow_drop_down'}
        variant="secondary"
        size={'sm'}
        onClick={() => onMoveDown()}
      />
    </div>
  );
}
