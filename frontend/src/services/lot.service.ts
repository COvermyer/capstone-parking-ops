
import api from './api';

import {
    Lot,
    GetLotsResponse
} from '../models/lot.model';

const getAllLots = async (): Promise<Lot[]> => {
    const response = await api.get<GetLotsResponse>('/api/lots');

    return response.data.lots;
};

const lotService = {
    getAllLots
};

export default lotService;
