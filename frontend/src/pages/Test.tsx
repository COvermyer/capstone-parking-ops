import { useState } from 'react';

import UserList from "../components/users/UserList";
import UserSearchFilter from '../components/users/UserSearchFilter';
import SearchBar from "../components/search/SearchBar";
import type { User } from "../models/user.model";

import Button from '../components/common/Button';
import Input from '../components/common/Input';
import TextArea from '../components/common/TextArea';
import Select from '../components/common/Select';
import FormField from '../components/common/FormField';

const Test = () => {
    const testUsers: User[] = [
        {
            user_id: 1,
            company_id: 1,
            first_name: 'John',
            last_name: 'Smith',
            email: 'john.smith@example.com',
            phone_number: '602-555-1234',
            created: '2026-08-01',
            roles: ['ADMIN']
        },
        {
            user_id: 2,
            company_id: 1,
            first_name: 'Jane',
            last_name: 'Doe',
            email: 'jane.doe@example.com',
            phone_number: '602-555-5678',
            created: '2026-08-03',
            roles: ['USER']
        }
    ];

    const [searchTerm, setSearchTerm] = useState('');
    const [role, setRole] = useState('');
    const handleSearch = (searchTerm: string) => {
        setSearchTerm(searchTerm);
        console.log(`Searching for ${searchTerm}`);
    };
    
    return(
        <div className="test-page">
            <div><SearchBar onSearch={handleSearch} filterContent={<UserSearchFilter onChange={setRole}/>}/></div>

            {searchTerm && (
                <p>
                    Current Search: {searchTerm}
                    Role: {role}
                </p>
            )}

            <h1>Users</h1>
            <UserList users={testUsers} />

            <hr />

            <Button 
                variant="primary"
                onClick={() => console.log('Button clicked!')}
            >
                Click Me
            </Button>
            <Button 
                variant="secondary"
                onClick={() => console.log('Button clicked!')}
            >
                Click Me
            </Button>
            <Button 
                variant="outline"
                onClick={() => console.log('Button clicked!')}
            >
                Click Me
            </Button>
            <Button 
                variant="danger"
                onClick={() => console.log('Button clicked!')}
            >
                Click Me
            </Button>
            <Button 
                variant="ghost"
                onClick={() => console.log('Button clicked!')}
            >
                Click Me
            </Button>

            <hr />
            <Input />

            <hr />
            <TextArea />

            <FormField
              id="permitType"
              label="Permit Type"
              required
              description="Select the permit you wish to purchase."
            >
              <Select
                id="permitType"
                name="permitType"
                placeholder="Select a permit type"
                // options={"Permit Type 1", "Permit Type 2", "Permit Type 3"}
                value={""}
                required
              />
            </FormField>
        </div>
    )
};

export default Test;