import StatCardContainer from "../components/sections/AdminDashboard/StatCardContainer";
import ChartContainer from "../components/sections/AdminDashboard/ChartContainer";
import ReservationsTableContainer from "../components/sections/AdminDashboard/ReservationsTableContainer";
function Dashboard() {
    return (
        <>
            <h1>Soy el contenido del Dashboard</h1>
            <StatCardContainer />
            <ChartContainer />
            <ReservationsTableContainer />
        </>
    );
}
export default Dashboard