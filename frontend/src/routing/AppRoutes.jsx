import { Route, Routes } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import Notifications from '../pages/Notifications'
import ProtectedRoute from './ProtectedRoute'
import Home from '../pages/Home'
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import MyAccount from '../pages/account/MyAccount'
import AdopterDashboard from '../pages/dashboard/AdopterDashboard'
import ShelterDashboard from '../pages/dashboard/ShelterDashboard'
import AdminDashboard from '../pages/dashboard/AdminDashboard'
import ShelterVerification from '../pages/admin/ShelterVerification'
import AdminListings from '../pages/admin/AdminListings'
import EditProfile from '../pages/account/EditProfile'
import ChangePassword from '../pages/account/ChangePassword'
import ForgotPassword from '../pages/auth/ForgotPassword'
import ResetPassword from '../pages/auth/ResetPassword'
import PetPhotos from '../pages/shelter/PetPhotos'
import PetHealth from '../pages/shelter/PetHealth'
import MyPets from '../pages/shelter/MyPets'
import PetForm from '../pages/shelter/PetForm'
import PetCatalog from '../pages/catalog/PetCatalog'
import PetDetail from '../pages/catalog/PetDetail'
import ShelterMap from '../pages/map/ShelterMap'
import ApplyForm from '../pages/adopter/ApplyForm'
import MyApplications from '../pages/adopter/MyApplications'
import MyFavorites from '../pages/adopter/MyFavorites'
import ShelterApplications from '../pages/shelter/ShelterApplications'
import ApplicationReview from '../pages/shelter/ApplicationReview'
import NotFound from '../pages/NotFound'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/pets" element={<PetCatalog />} />
        <Route path="/shelters" element={<ShelterMap />} />
        <Route path="/pets/:petId" element={<PetDetail />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/account" element={<MyAccount />} />
          <Route path="/account/edit" element={<EditProfile />} />
          <Route path="/account/password" element={<ChangePassword />} />
          <Route path="/notifications" element={<Notifications />} />
        </Route>

        <Route element={<ProtectedRoute roles={['ADOPTER']} />}>
          <Route path="/adopter" element={<AdopterDashboard />} />
          <Route path="/adopter/applications" element={<MyApplications />} />
          <Route path="/adopter/favorites" element={<MyFavorites />} />
          <Route path="/pets/:petId/apply" element={<ApplyForm />} />
        </Route>

        <Route element={<ProtectedRoute roles={['SHELTER']} />}>
        <Route path="/shelter" element={<ShelterDashboard />} />
        <Route path="/shelter/pets" element={<MyPets />} />
        <Route path="/shelter/pets/new" element={<PetForm />} />
        <Route path="/shelter/pets/:petId/edit" element={<PetForm />} />
        <Route path="/shelter/pets/:petId/photos" element={<PetPhotos />} />
        <Route path="/shelter/pets/:petId/health" element={<PetHealth />} />
        <Route path="/shelter/applications" element={<ShelterApplications />} />
        <Route path="/shelter/applications/:applicationId" element={<ApplicationReview />} />
        </Route>

        <Route element={<ProtectedRoute roles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/shelters" element={<ShelterVerification />} />
          <Route path="/admin/listings" element={<AdminListings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>

    </Routes>
  )
}