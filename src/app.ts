import knex, { migrate, seed } from "#postgres/knex.js";
import dotenv from "dotenv";

dotenv.config();
const currentDate = new Date();

async function fetching<T>(today: string): Promise<T> {
    const response = await fetch('https://common-api.wildberries.ru/api/v1/tariffs/box?date='+today, { 
            method: 'get', 
            headers: new Headers({
                'Authorization': 'eyJhbGciOiJFUzI1NiIsImtpZCI6IjIwMjUwNTIwdjEiLCJ0eXAiOiJKV1QifQ.eyJlbnQiOjEsImV4cCI6MTc2NTY3MDIyOSwiaWQiOiIwMTk3NmU0Yy1mZTgwLTc1NDAtODkyMi02NGE5ZWUzYTU4MzYiLCJpaWQiOjQ1OTExNjA5LCJvaWQiOjExMzA0NiwicyI6MTA3Mzc0MTgzMiwic2lkIjoiOTMyYzE3NmEtNTA4NS01YzZmLWJjMzMtNGU4NGNkZjU4ZDdlIiwidCI6ZmFsc2UsInVpZCI6NDU5MTE2MDl9.wDoH8FLdZu1049uPCmhx3UHaw28YJB-CylWeD2LgkpRZFIMlOsUlnlVmfmYKy__JWNjfbDkOtdJ69QpSD5EKag', 
                'Content-Type': 'application/x-www-form-urlencoded'
            })
        });
    if (!response.ok) {
        throw new Error(response.statusText);
    }
    return await response.json() as T;
}

async function getFetch(today: string) {
  return await fetching<any>(today);
}

async function gettingTariff<T>(today: string) {
  return await knex('tariff_times').count('id').where({ watchDate: today }).first() as T;
}

async function getTariffToday(today: string) {
  return await gettingTariff<any>(today);
}

async function updatingTariff<T>(today: string, next_box: string, till_max: string) {
  return await knex('tariff_times').where({ watchDate: today }).update({
                watchDate: today,
                dtNextBox: next_box,
                dtTillMax: till_max
            }).returning('id')
            .catch(e => console.log(e.message)) as T;
}

async function updTariffToday(today: string, next_box: string, till_max: string) {
  return await updatingTariff<any>(today, next_box, till_max);
}

async function addingTariff<T>(today: string, next_box: string, till_max: string) {
  return await knex('tariff_times').insert({
                watchDate: today,
                dtNextBox: next_box,
                dtTillMax: till_max
            }).returning('id')
            .catch(e => console.log(e.message));
}

async function addTariffToday(today: string, next_box: string, till_max: string) {
  return await addingTariff<any>(today, next_box, till_max);
}

async function fetchData() {
    let today = currentDate.getFullYear().toString()+"-"+(currentDate.getMonth()+1).toString().padStart(2, '0')+"-"+currentDate.getDate().toString().padStart(2, '0');
    let response = await getFetch(today);
    console.log("Inserting data for: "+today);
    
    let counted = await getTariffToday(today);
    let insertResponse = null;
    let next_box = response.response.data.dtNextBox;
    let till_max = response.response.data.dtTillMax;
    if (next_box == "") { next_box = null }
    if (till_max == "") { till_max = null }
    try {
        parseInt(counted.count)
        if (counted.count == 1) {
            insertResponse = await updTariffToday(today, next_box, till_max);
        }
        else {
            insertResponse = await addTariffToday(today, next_box, till_max);
        }
        let rowID = insertResponse[0].id
        console.log("Tariff data is inserted and goes by ID "+rowID);
        if (counted.count == 0) {
            response.response.data.warehouseList.forEach((element : any) => {
                knex('warehouses').insert({
                    boxDeliveryBase: parseFloat(element.boxDeliveryBase),
                    boxDeliveryCoefExpr: parseFloat(element.boxDeliveryCoefExpr),
                    boxDeliveryLiter: parseFloat(element.boxDeliveryLiter),
                    boxDeliveryMarketplaceBase: parseFloat(element.boxDeliveryMarketplaceBase),
                    boxDeliveryMarketplaceCoefExpr: parseFloat(element.boxDeliveryMarketplaceCoefExpr),
                    boxDeliveryMarketplaceLiter: parseFloat(element.boxDeliveryMarketplaceLiter),
                    boxStorageBase: parseFloat(element.boxStorageBase),
                    boxStorageCoefExpr: parseFloat(element.boxStorageCoefExpr),
                    boxStorageLiter: parseFloat(element.boxStorageLiter),
                    geoName: element.geoName,
                    warehouseName: element.warehouseName,
                    tariff_id: rowID
                }).returning('id').then((res: any) => console.log("Warehouse data is added and goes by ID "+res[0].id))
                .catch(e => console.log(e.message));
            });
        }
    }
    catch(e) {
        if (typeof e === "string") {
            console.log(e.toUpperCase())
        } else if (e instanceof Error) {
            console.log(e.message)
        }
    }
}


await migrate.latest();
await seed.run();

console.log("All migrations and seeds have been run");

fetchData()
setInterval(fetchData, 1000 * 60 * 60);