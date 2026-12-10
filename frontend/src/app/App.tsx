import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from '../pages/LoginPage';
import Default from "../pages/Default";
import ProtectedRoute from "../components/ProtectedRoute";
import Unauthorized from "../pages/Unauthorized";
import { ComponentTest, LayoutTest, PageLayoutTest } from "../pages";
import '../styles/global.css';

const App = () => {
	return(
		<BrowserRouter>
			<Routes>
				<Route 
					path="/"
					element={<Default />}
				/>
				<Route 
					path="/test/layout"
					element={<LayoutTest />}
				/>
				<Route 
					path="/test/page-layout"
					element={<PageLayoutTest />}
				/>
				<Route 
					path="/test/components"
					element={<ComponentTest />}
				/>
				<Route 
					path='/login'
					element={<LoginPage />}
				/>
				<Route 
					path='/unauthorized'
					element={<Unauthorized />}
				/>

				<Route 
					path='/users'
					element={<h1>Users</h1>}
				/>

				<Route element={<ProtectedRoute allowedRoles={['ADMIN']}/>}>
					<Route 
						path='/protected'
						element={<h1>Protected</h1>}
					/>
				</Route>
			</Routes>
		</BrowserRouter>
	);
}

export default App;