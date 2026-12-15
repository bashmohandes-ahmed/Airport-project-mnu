-- Fictional demo data only. Run AFTER schema.sql.
-- Names, passport-like identifiers, emails and operational records below are synthetic.
insert into public.airports(name,iata_code,city,country) values
('Mansoura Regional Airport','MNS','Mansoura','Egypt'),
('Cairo International Airport','CAI','Cairo','Egypt'),
('Borg El Arab Airport','HBE','Alexandria','Egypt')
on conflict(iata_code) do nothing;

insert into public.terminals(airport_id,terminal_name,terminal_code)
select airport_id,'Main Terminal','MNS-T1' from public.airports where iata_code='MNS'
on conflict(terminal_code) do nothing;
insert into public.terminals(airport_id,terminal_name,terminal_code)
select airport_id,'International Terminal','CAI-T2' from public.airports where iata_code='CAI'
on conflict(terminal_code) do nothing;
insert into public.terminals(airport_id,terminal_name,terminal_code)
select airport_id,'Passenger Terminal','HBE-T1' from public.airports where iata_code='HBE'
on conflict(terminal_code) do nothing;

insert into public.gates(terminal_id,gate_number,gate_type,status)
select terminal_id,v.gate_number,v.gate_type,'Available'
from public.terminals t
cross join (values ('M01','Domestic'),('M02','International'),('M03','Remote')) as v(gate_number,gate_type)
where t.terminal_code='MNS-T1'
on conflict(gate_number) do nothing;

insert into public.airlines(name,iata_code) values
('Nile Wings','NW'),('Delta Air','DA'),('Egypt Regional','ER')
on conflict do nothing;

insert into public.aircraft_models(manufacturer,model_name,capacity) values
('Airbus','A320 Demo',180),('Boeing','737-800 Demo',189),('Embraer','E190 Demo',100)
on conflict(manufacturer,model_name) do nothing;

insert into public.aircraft(registration_number,airline_id,aircraft_model_id,status)
select v.reg, a.airline_id, m.aircraft_model_id, 'Available'
from (values ('SU-MNA','Nile Wings','A320 Demo'),('SU-MNB','Delta Air','737-800 Demo'),('SU-MNC','Egypt Regional','E190 Demo')) v(reg,airline,model)
join public.airlines a on a.name=v.airline
join public.aircraft_models m on m.model_name=v.model
on conflict(registration_number) do nothing;

insert into public.routes(route_code,origin_airport_id,destination_airport_id,distance_km)
select 'MNS-CAI',o.airport_id,d.airport_id,120 from public.airports o, public.airports d
where o.iata_code='MNS' and d.iata_code='CAI'
on conflict(route_code) do nothing;
insert into public.routes(route_code,origin_airport_id,destination_airport_id,distance_km)
select 'MNS-HBE',o.airport_id,d.airport_id,150 from public.airports o, public.airports d
where o.iata_code='MNS' and d.iata_code='HBE'
on conflict(route_code) do nothing;
insert into public.routes(route_code,origin_airport_id,destination_airport_id,distance_km)
select 'CAI-MNS',o.airport_id,d.airport_id,120 from public.airports o, public.airports d
where o.iata_code='CAI' and d.iata_code='MNS'
on conflict(route_code) do nothing;

insert into public.flights(flight_number,route_id,aircraft_id,gate_id,departure_time,arrival_time,status)
select v.flight_no,r.route_id,a.aircraft_id,g.gate_id,
       now() + v.day_offset * interval '1 day' + interval '10 hours',
       now() + v.day_offset * interval '1 day' + interval '12 hours',
       v.status
from (values ('NW301','MNS-CAI','SU-MNA','M01',1,'Scheduled'),
             ('DA214','MNS-HBE','SU-MNB','M02',2,'Boarding'),
             ('ER118','CAI-MNS','SU-MNC','M03',3,'Scheduled')) as v(flight_no,route_code,reg,gate_no,day_offset,status)
join public.routes r on r.route_code=v.route_code
join public.aircraft a on a.registration_number=v.reg
join public.gates g on g.gate_number=v.gate_no
on conflict(flight_number) do nothing;

insert into public.passengers(full_name,passport_number,nationality,email,phone) values
('Omar Hassan Demo','DEMO-EG-1001','Egyptian','omar.demo1001@example.test','01000001001'),
('Mariam Adel Demo','DEMO-EG-1002','Egyptian','mariam.demo1002@example.test','01000001002'),
('Youssef Nabil Demo','DEMO-EG-1003','Egyptian','youssef.demo1003@example.test','01000001003'),
('Lina Farouk Demo','DEMO-EG-1004','Egyptian','lina.demo1004@example.test','01000001004'),
('Adam Saleh Demo','DEMO-EG-1005','Egyptian','adam.demo1005@example.test','01000001005'),
('Nour Samir Demo','DEMO-EG-1006','Egyptian','nour.demo1006@example.test','01000001006')
on conflict(passport_number) do nothing;

insert into public.bookings(booking_reference,passenger_id,booking_date,status)
select v.ref,p.passenger_id,current_date - v.days_ago,v.status
from (values ('DEMO-BK-001','DEMO-EG-1001',2,'Confirmed'),
             ('DEMO-BK-002','DEMO-EG-1002',1,'Pending'),
             ('DEMO-BK-003','DEMO-EG-1003',0,'Confirmed')) v(ref,passport,days_ago,status)
join public.passengers p on p.passport_number=v.passport
on conflict(booking_reference) do nothing;

insert into public.tickets(booking_id,flight_id,seat_number,travel_class,price)
select b.booking_id,f.flight_id,v.seat,v.class,v.price
from (values ('DEMO-BK-001','NW301','12A','Economy',1500),
             ('DEMO-BK-002','DA214','04C','Business',3200),
             ('DEMO-BK-003','ER118','18F','Economy',1250)) v(booking,flight_no,seat,class,price)
join public.bookings b on b.booking_reference=v.booking
join public.flights f on f.flight_number=v.flight_no
on conflict(flight_id,seat_number) do nothing;

insert into public.baggage(ticket_id,weight_kg,status)
select t.ticket_id,v.weight,v.status
from (values ('NW301','12A',18.5,'Checked In'),('DA214','04C',21.0,'Loaded'),('ER118','18F',16.2,'In Transit')) v(flight_no,seat,weight,status)
join public.flights f on f.flight_number=v.flight_no
join public.tickets t on t.flight_id=f.flight_id and t.seat_number=v.seat
where not exists(select 1 from public.baggage b where b.ticket_id=t.ticket_id);

insert into public.payments(booking_id,amount,payment_method,payment_date,payment_status)
select b.booking_id,v.amount,v.method,now() - interval '1 day',v.status
from (values ('DEMO-BK-001',1500,'Credit Card','Paid'),
             ('DEMO-BK-002',3200,'Cash','Pending'),
             ('DEMO-BK-003',1250,'Bank Transfer','Paid')) v(ref,amount,method,status)
join public.bookings b on b.booking_reference=v.ref
where not exists(select 1 from public.payments p where p.booking_id=b.booking_id);

insert into public.employees(airport_id,full_name,job_title,hire_date,salary,email)
select a.airport_id,v.name,v.title,current_date - v.days_ago,v.salary,v.email
from public.airports a
cross join (values ('Hany Mostafa Demo','Operations Manager',900,18000,'hany.demo@example.test'),
                   ('Salma Ibrahim Demo','Flight Operations Officer',600,12000,'salma.demo@example.test'),
                   ('Karim Adel Demo','Ground Services Supervisor',450,10500,'karim.demo@example.test'),
                   ('Nada Fathy Demo','Passenger Services Agent',300,8500,'nada.demo@example.test'),
                   ('Mina Samir Demo','Security Coordinator',250,9500,'mina.demo@example.test'),
                   ('Farah Tarek Demo','Maintenance Technician',180,9000,'farah.demo@example.test')) v(name,title,days_ago,salary,email)
where a.iata_code='MNS'
on conflict(email) do nothing;

insert into public.crew_assignments(flight_id,employee_id,crew_role)
select f.flight_id,e.employee_id,v.role
from (values ('NW301','hany.demo@example.test','Flight Supervisor'),
             ('DA214','salma.demo@example.test','Operations Officer'),
             ('ER118','karim.demo@example.test','Ground Coordinator')) v(flight_no,email,role)
join public.flights f on f.flight_number=v.flight_no
join public.employees e on e.email=v.email
on conflict(flight_id,employee_id) do nothing;
