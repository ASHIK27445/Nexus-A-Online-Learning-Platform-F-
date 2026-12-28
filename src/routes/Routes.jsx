import { createBrowserRouter, redirect } from "react-router"
import HomePage from "../Home/HomePage";
import App from "../App";
import Demo from "../Demo"
import Login from "../components/Authentication/Login";
import Register from "../components/Authentication/Register";
import PrivateRouter from "../components/Authentication/PrivateRouter";
import Dashboard from "../components/Dashboard/Dashboard";
import AddCourse from "../components/course/AddCourse";
import DetailsCourse from "../components/course/DetailsCourse";
import MyCourses from "../components/course/MyCourse";
import AllCourses from "../components/course/AllCourses";
import UpdateCourse from "../components/course/UpdateCourse";
import EnrolledCourses from "../components/course/EnrolledCourses";
import TopInstructors from "../components/course/TopInstructors";
import ErrorPage from "../components/Error/ErrorPage";
import TermsOfService from "../components/Others/TermsOfService";
import PrivacyPolicy from "../components/Others/PrivacyPolicy";
import AboutUs from "../components/Others/AboutUs";
import JWTMasteryCourse from "../components/course/JWTMasteryCourse";
import MenuPage from "../components/Others/MenuPage";
import { PostCollectionHome } from "../components/PostCollection/PostCollectionHome";
import { NewPostCollection, EditPostCollection } from "../components/PostCollection/PostCollectionEditor";
import { PostCollectionDetails } from "../components/PostCollection/PostCollectionDetails";
import PostCollectionManagement from "../components/PostCollection/PostCollectionManagement";
import ArchiveMSGCollection from "../components/MessengerArchive/ArchiveMSGCollection"

export const router = createBrowserRouter([
    {
        path:'/', Component: App ,
        children: [
            {
                index: true, Component: HomePage
            },
            {
                path:"/login", Component: Login
            },
            {
                path:'/register', Component: Register
            },
            {
                path: '/dashboard', element: <PrivateRouter><Dashboard></Dashboard></PrivateRouter>
            },
            {
                path: '/dashboard/addCourse', element: <PrivateRouter><AddCourse></AddCourse></PrivateRouter>
            },
            {
                path: '/dashboard/post-collection', element: <PrivateRouter><PostCollectionManagement /></PrivateRouter>
            },
            {
                path: '/dashboard/archive-msg-collection', element: <PrivateRouter><ArchiveMSGCollection /></PrivateRouter>
            },
            {
                path: '/dashboard/post-collection/new', element: <PrivateRouter><NewPostCollection /></PrivateRouter>
            },
            {
                path: '/dashboard/post-collection/:id/edit', element: <PrivateRouter><EditPostCollection /></PrivateRouter>
            },
            {
                path: '/post-collection', Component: PostCollectionHome
            },
            {
                path: '/post-collection/new', loader: () => redirect("/dashboard/post-collection/new")
            },
            {
                path: '/post-collection/:id/edit', loader: ({ params }) => redirect(`/dashboard/post-collection/${params.id}/edit`)
            },
            {
                path: '/post-collection/:id', Component: PostCollectionDetails
            },
            {
                path: '/viewDetails/:id', element: <DetailsCourse></DetailsCourse>
            },
            {
                path: '/myCourses', element: <PrivateRouter><MyCourses></MyCourses></PrivateRouter>
            },
            {
                path:'/allCourses', element: <AllCourses></AllCourses>
            },
            {
                path:'/updateCourse/:id', element: <PrivateRouter><UpdateCourse></UpdateCourse></PrivateRouter>
            },
            {
                path:'/myEnrollCourse', element:<PrivateRouter><EnrolledCourses></EnrolledCourses></PrivateRouter> 
            },
            {
                path: '/termsofservice', Component: TermsOfService
            },
            {
                path: '/terms-of-service', Component: TermsOfService
            },
            {
                path: '/privacyPolicy', Component: PrivacyPolicy
            },
            {
                path: '/privacy-policy', Component: PrivacyPolicy
            },
            {
                path: '/aboutUs', Component: AboutUs
            },
            {
                path: '/jwt-token', Component: JWTMasteryCourse
            },
        ]
    },
    {
        path: '*', Component: ErrorPage
    },
    {
        path: '/menu', Component: MenuPage
    }
])