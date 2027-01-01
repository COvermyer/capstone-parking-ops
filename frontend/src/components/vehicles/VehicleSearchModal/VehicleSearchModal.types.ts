
import { VehicleResponse } from '../../../models/vehicle.model';

export interface VehicleSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (vehicle: VehicleResponse) => void;
}
