from channels.generic.websocket import AsyncJsonWebsocketConsumer

class TrackingConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.trip_id=self.scope["url_route"]["kwargs"]["trip_id"]
        await self.channel_layer.group_add(f"trip-{self.trip_id}",self.channel_name)
        await self.accept()
    async def disconnect(self,code):
        await self.channel_layer.group_discard(f"trip-{self.trip_id}",self.channel_name)
    async def receive_json(self,content):
        await self.channel_layer.group_send(f"trip-{self.trip_id}",{
            "type":"location.update","location":content})
    async def location_update(self,event):
        await self.send_json(event["location"])
