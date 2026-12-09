import { RouterProvider } from 'react-router';

import SiteAccess from './components/SiteAccess';
import ThemeProvider from './components/ThemeProvider';
import router from './routes';

function App() {
    return (
        <ThemeProvider>
            <SiteAccess>
                <RouterProvider router={router} />
            </SiteAccess>
        </ThemeProvider>
    );
}

export default App;
