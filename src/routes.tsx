import Home from './pages/Home';
import About from './pages/About';
import Movies from './pages/Movies';
import CreateMovieRoom from './pages/CreateMovieRoom';
import Music from './pages/Music';
import Games from './pages/Games';
import OTTWatchParty from './pages/OTTWatchParty';
import Login from './pages/Login';
import StatsPage from './pages/StatsPage';
import FirebaseTest from './pages/FirebaseTest';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Community from './pages/Community';
import CommunityDetail from './pages/CommunityDetail';
import PostDetail from './pages/PostDetail';
import CreatePost from './pages/CreatePost';
import CreateCommunity from './pages/CreateCommunity';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Home',
    path: '/',
    element: <Home />,
    visible: true
  },
  {
    name: 'Movies',
    path: '/movies',
    element: <Movies />,
    visible: false
  },
  {
    name: 'Create Movie Room',
    path: '/movies/create',
    element: <CreateMovieRoom />,
    visible: true
  },
  {
    name: 'Music',
    path: '/music',
    element: <Music />,
    visible: true
  },
  {
    name: 'Games',
    path: '/games',
    element: <Games />,
    visible: true
  },
  {
    name: 'OTT Watch Party',
    path: '/ott-watch-party',
    element: <OTTWatchParty />,
    visible: true
  },
  {
    name: 'Blog',
    path: '/blog',
    element: <Blog />,
    visible: true
  },
  {
    name: 'Blog Post',
    path: '/blog/:slug',
    element: <BlogPost />,
    visible: false
  },
  {
    name: 'Community',
    path: '/community',
    element: <Community />,
    visible: true
  },
  {
    name: 'Community Detail',
    path: '/community/c/:communityName',
    element: <CommunityDetail />,
    visible: false
  },
  {
    name: 'Post Detail',
    path: '/community/post/:postId',
    element: <PostDetail />,
    visible: false
  },
  {
    name: 'Create Post',
    path: '/community/create-post',
    element: <CreatePost />,
    visible: false
  },
  {
    name: 'Create Community',
    path: '/community/create',
    element: <CreateCommunity />,
    visible: false
  },
  {
    name: 'About',
    path: '/about',
    element: <About />,
    visible: true
  },
  {
    name: 'Stats',
    path: '/stats',
    element: <StatsPage />,
    visible: true
  },
  {
    name: 'Login',
    path: '/login',
    element: <Login />,
    visible: false
  },
  {
    name: 'Firebase Test',
    path: '/firebase-test',
    element: <FirebaseTest />,
    visible: false
  }
];

export default routes;
