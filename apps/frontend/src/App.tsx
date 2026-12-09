import { RouterProvider } from 'react-router';

import SiteAccess from './components/SiteAccess';
import router from './routes';

function App() {
    return (
        <SiteAccess>
            <RouterProvider router={router} />
        </SiteAccess>
    );
}

export default App;
