import { Form, type ModalProps } from 'react-bootstrap';
import ModalPage from '../../common/ModalPage/ModalPage.tsx';

type Props = ModalProps & {
  onSave?: () => void;
  onCancel?: () => void;
};

export default function SurveyFormModal({ onSave, onCancel, ...props }: Props) {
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
            onClick: () => (onCancel ? onCancel() : null),
          },
          {
            name: 'save',
            label: 'Enregistrer',
            onClick: () => (onSave ? onSave() : null),
          },
        ],
      }}
    >
      <Form.Group className="mb-3" controlId="eventForm.NameInput">
        <Form.Label>Nom</Form.Label>
        <Form.Control
          type="text"
          placeholder="Nom"
          className="username"
          value={props.formData?.name || ''}
          onChange={(e) =>
            props.onChange({
              ...props.formData,
              name: e.target.value,
            })
          }
        />
      </Form.Group>
    </ModalPage>
  );
}
